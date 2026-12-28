"""Canonical Versioned Quantum Circuit Intermediate Representation (Circuit IR v1)."""

import math
from typing import List, Literal, Optional
from pydantic import BaseModel, Field, StrictBool, StrictFloat, StrictInt, model_validator

from app.core.config import get_settings

SINGLE_QUBIT_GATES = {"h", "x", "y", "z", "s", "t"}
ROTATION_GATES = {"rx", "ry", "rz"}
CONTROLLED_GATES = {"cx", "cz"}
SWAP_GATES = {"swap"}
SUPPORTED_GATES = SINGLE_QUBIT_GATES | ROTATION_GATES | CONTROLLED_GATES | SWAP_GATES

GateName = Literal["h", "x", "y", "z", "s", "t", "rx", "ry", "rz", "cx", "cz", "swap"]


class GateOperation(BaseModel):
    gate: GateName
    controls: List[StrictInt] = Field(default_factory=list, max_length=2)
    targets: List[StrictInt] = Field(default_factory=list, max_length=2)
    parameters: List[StrictFloat] = Field(default_factory=list, max_length=4)

    @model_validator(mode="after")
    def validate_gate_shape(self) -> "GateOperation":
        g = self.gate
        if g in SINGLE_QUBIT_GATES:
            if len(self.targets) != 1 or len(self.controls) != 0 or len(self.parameters) != 0:
                raise ValueError(
                    f"Gate '{g}' requires exactly 1 target, 0 controls, and 0 parameters."
                )
        elif g in ROTATION_GATES:
            if len(self.targets) != 1 or len(self.controls) != 0 or len(self.parameters) != 1:
                raise ValueError(
                    f"Rotation gate '{g}' requires exactly 1 target, 0 controls, and 1 angle parameter (radians)."
                )
            theta = self.parameters[0]
            if not math.isfinite(theta) or abs(theta) > 1e6:
                raise ValueError(f"Rotation parameter for '{g}' must be finite and within [-1e6, 1e6].")
        elif g in CONTROLLED_GATES:
            if len(self.controls) != 1 or len(self.targets) != 1 or len(self.parameters) != 0:
                raise ValueError(
                    f"Controlled gate '{g}' requires exactly 1 control, 1 target, and 0 parameters."
                )
            if self.controls[0] == self.targets[0]:
                raise ValueError(
                    f"Controlled gate '{g}' cannot have the same qubit ({self.controls[0]}) as both control and target."
                )
        elif g in SWAP_GATES:
            if len(self.targets) != 2 or len(self.controls) != 0 or len(self.parameters) != 0:
                raise ValueError("Gate 'swap' requires exactly 2 target qubits and 0 controls.")
            if self.targets[0] == self.targets[1]:
                raise ValueError("Gate 'swap' requires two distinct target qubits.")
        return self


class MeasurementOperation(BaseModel):
    qubit: StrictInt = Field(ge=0)
    classical_bit: StrictInt = Field(ge=0)


class CircuitIR(BaseModel):
    schema_version: Literal[1] = 1
    qubits: StrictInt = Field(ge=1)
    classical_bits: StrictInt = Field(ge=0, default=0)
    operations: List[GateOperation] = Field(default_factory=list, max_length=256)
    measurements: List[MeasurementOperation] = Field(default_factory=list, max_length=16)

    @model_validator(mode="after")
    def validate_circuit_bounds(self) -> "CircuitIR":
        settings = get_settings()
        if self.qubits > settings.max_qubits:
            raise ValueError(
                f"Circuit exceeds maximum allowed qubits ({settings.max_qubits}). Got {self.qubits}."
            )
        if self.classical_bits > settings.max_qubits:
            raise ValueError(
                f"Circuit exceeds maximum allowed classical bits ({settings.max_qubits})."
            )
        if len(self.operations) > settings.max_operations:
            raise ValueError(
                f"Circuit exceeds maximum allowed operations ({settings.max_operations})."
            )
        for idx, op in enumerate(self.operations):
            for q in op.controls + op.targets:
                if q < 0 or q >= self.qubits:
                    raise ValueError(
                        f"Operation #{idx} ('{op.gate}') references invalid qubit index {q} for a {self.qubits}-qubit circuit."
                    )
        seen_cbit = set()
        seen_qubit = set()
        for m in self.measurements:
            if m.qubit < 0 or m.qubit >= self.qubits:
                raise ValueError(
                    f"Measurement references invalid qubit index {m.qubit} for a {self.qubits}-qubit circuit."
                )
            if self.classical_bits == 0:
                raise ValueError(
                    "Circuit has measurements but classical_bits is 0. Set classical_bits >= number of measured bits."
                )
            if m.classical_bit < 0 or m.classical_bit >= self.classical_bits:
                raise ValueError(
                    f"Measurement references invalid classical bit {m.classical_bit} (classical_bits={self.classical_bits})."
                )
            if m.classical_bit in seen_cbit:
                raise ValueError(
                    f"Duplicate measurement into classical bit {m.classical_bit} is not supported in v1 terminal measurement model."
                )
            if m.qubit in seen_qubit:
                raise ValueError(
                    f"Duplicate measurement of qubit {m.qubit} is not supported in v1 terminal measurement model."
                )
            seen_cbit.add(m.classical_bit)
            seen_qubit.add(m.qubit)
        return self


class NoiseConfig(BaseModel):
    enabled: StrictBool = False
    depolarizing_1q: StrictFloat = Field(default=0.02, ge=0.0, le=0.2, allow_inf_nan=False)
    depolarizing_2q: StrictFloat = Field(default=0.05, ge=0.0, le=0.4, allow_inf_nan=False)
    readout_error: StrictFloat = Field(default=0.02, ge=0.0, le=0.2, allow_inf_nan=False)


class SimulationRequest(BaseModel):
    circuit: CircuitIR
    shots: StrictInt = Field(default=1024, ge=1)
    seed: Optional[StrictInt] = Field(default=None, ge=0, le=2147483647)
    include_steps: bool = Field(default=False)
    noise_config: Optional[NoiseConfig] = None

    @model_validator(mode="after")
    def validate_shots(self) -> "SimulationRequest":
        settings = get_settings()
        if self.shots > settings.max_shots:
            raise ValueError(
                f"Requested shots ({self.shots}) exceeds maximum allowed ({settings.max_shots})."
            )
        return self
