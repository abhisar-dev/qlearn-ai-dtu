"""Multi-SDK quantum backend adapter architecture (extension point for PDF Page 5).

Qiskit Aer is the sole active, verified execution engine in v1.
Cirq and PennyLane adapters are explicitly registered as planned P2 extensions
so QLearn AI never falsely claims unimplemented SDKs are operational.
"""

from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional

from app.quantum.circuit_ir import CircuitIR


class QuantumSDKAdapter(ABC):
    name: str
    status: str  # "implemented" | "planned_p2"

    @abstractmethod
    def simulate(
        self,
        ir: CircuitIR,
        shots: int = 1024,
        seed: Optional[int] = None,
        include_steps: bool = False,
    ) -> Dict[str, Any]:
        raise NotImplementedError


class QiskitAerAdapter(QuantumSDKAdapter):
    name = "qiskit"
    status = "implemented"

    def simulate(
        self,
        ir: CircuitIR,
        shots: int = 1024,
        seed: Optional[int] = None,
        include_steps: bool = False,
    ) -> Dict[str, Any]:
        from app.quantum.simulator import run_simulation

        return run_simulation(ir=ir, shots=shots, seed=seed, include_steps=include_steps)


class CirqPlannedAdapter(QuantumSDKAdapter):
    name = "cirq"
    status = "planned_p2"

    def simulate(
        self,
        ir: CircuitIR,
        shots: int = 1024,
        seed: Optional[int] = None,
        include_steps: bool = False,
    ) -> Dict[str, Any]:
        raise NotImplementedError(
            "Cirq SDK adapter is a planned P2 extension and is not implemented in this release."
        )


class PennyLanePlannedAdapter(QuantumSDKAdapter):
    name = "pennylane"
    status = "planned_p2"

    def simulate(
        self,
        ir: CircuitIR,
        shots: int = 1024,
        seed: Optional[int] = None,
        include_steps: bool = False,
    ) -> Dict[str, Any]:
        raise NotImplementedError(
            "PennyLane SDK adapter is a planned P2 extension and is not implemented in this release."
        )


SDK_REGISTRY: Dict[str, QuantumSDKAdapter] = {
    "qiskit": QiskitAerAdapter(),
    "cirq": CirqPlannedAdapter(),
    "pennylane": PennyLanePlannedAdapter(),
}


def list_sdk_adapters() -> List[Dict[str, str]]:
    return [{"name": adapter.name, "status": adapter.status} for adapter in SDK_REGISTRY.values()]
