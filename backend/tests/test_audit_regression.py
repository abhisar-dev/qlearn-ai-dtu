"""Independent Audit Regression Suite (Checkpoints D, E, F).

Covers:
- Complete 12-gate mathematical verification (Y, S, T, RX, RY, RZ, CZ, SWAP, global phase).
- PDF Page 3 Advanced Algorithms: QAOA (2-qubit MaxCut) & VQE (2-qubit correlated ansatz).
- QT Mentor cross-user simulation isolation & unrun-circuit anti-hallucination grounding.
- Auth negative tests (401 unauthenticated, 409 duplicate email, 401 tampered JWT).
- Production JWT secret guard, HTTP security headers, SQLi safety, and rate limiter 429.
"""

import math
import pytest
from pydantic import ValidationError

from app.quantum.circuit_ir import CircuitIR, GateOperation, MeasurementOperation
from app.quantum.simulator import run_simulation
from app.quantum.algorithms import get_algorithm_by_slug
from app.core.config import Settings, get_settings
from app.main import _rate_buckets


def test_all_remaining_gates_math_audit():
    """Verify Y, S, T, RX, RY, RZ, CZ, SWAP, invalid cz/swap, and global phase equivalence."""
    # 1. Y|0> = i|1>, P(1) = 1.0
    res_y = run_simulation(
        CircuitIR(qubits=1, classical_bits=1, operations=[GateOperation(gate="y", targets=[0])], measurements=[MeasurementOperation(qubit=0, classical_bit=0)]),
        shots=128,
        seed=1,
    )
    assert res_y["probabilities"]["1"] == pytest.approx(1.0, abs=1e-6)
    amp_1 = next(e for e in res_y["statevector"] if e["basis"] == "1")
    assert amp_1["imag"] == pytest.approx(1.0, abs=1e-6)

    # 2. S·S = Z -> H -> S -> S -> H |0> = |1>
    res_ss = run_simulation(
        CircuitIR(
            qubits=1,
            classical_bits=1,
            operations=[
                GateOperation(gate="h", targets=[0]),
                GateOperation(gate="s", targets=[0]),
                GateOperation(gate="s", targets=[0]),
                GateOperation(gate="h", targets=[0]),
            ],
            measurements=[MeasurementOperation(qubit=0, classical_bit=0)],
        ),
        shots=128,
        seed=1,
    )
    assert res_ss["probabilities"]["1"] == pytest.approx(1.0, abs=1e-6)

    # 3. T^4 = Z -> H -> T^4 -> H |0> = |1>
    res_t4 = run_simulation(
        CircuitIR(
            qubits=1,
            classical_bits=1,
            operations=[
                GateOperation(gate="h", targets=[0]),
                GateOperation(gate="t", targets=[0]),
                GateOperation(gate="t", targets=[0]),
                GateOperation(gate="t", targets=[0]),
                GateOperation(gate="t", targets=[0]),
                GateOperation(gate="h", targets=[0]),
            ],
            measurements=[MeasurementOperation(qubit=0, classical_bit=0)],
        ),
        shots=128,
        seed=1,
    )
    assert res_t4["probabilities"]["1"] == pytest.approx(1.0, abs=1e-6)

    # 4. RX(pi)|0> = -i|1> (global phase -i, P(1) = 1.0)
    res_rx = run_simulation(
        CircuitIR(
            qubits=1,
            classical_bits=1,
            operations=[GateOperation(gate="rx", targets=[0], parameters=[math.pi])],
            measurements=[MeasurementOperation(qubit=0, classical_bit=0)],
        ),
        shots=128,
        seed=1,
    )
    assert res_rx["probabilities"]["1"] == pytest.approx(1.0, abs=1e-6)

    # 5. RY(pi/2)|0> = |+> -> Bloch (1, 0, 0); RZ(pi/2)|+> = |+i> -> Bloch (0, 1, 0)
    res_ry_rz = run_simulation(
        CircuitIR(
            qubits=1,
            classical_bits=1,
            operations=[
                GateOperation(gate="ry", targets=[0], parameters=[math.pi / 2]),
                GateOperation(gate="rz", targets=[0], parameters=[math.pi / 2]),
            ],
            measurements=[MeasurementOperation(qubit=0, classical_bit=0)],
        ),
        shots=128,
        seed=1,
    )
    assert res_ry_rz["bloch_vectors"][0]["y"] == pytest.approx(1.0, abs=1e-5)

    # 6. Standalone CZ phase-flip check: H(0), H(1), CZ(0,1) flips ONLY |11> amplitude to -0.5
    res_cz = run_simulation(
        CircuitIR(
            qubits=2,
            classical_bits=2,
            operations=[
                GateOperation(gate="h", targets=[0]),
                GateOperation(gate="h", targets=[1]),
                GateOperation(gate="cz", controls=[0], targets=[1]),
            ],
            measurements=[
                MeasurementOperation(qubit=0, classical_bit=0),
                MeasurementOperation(qubit=1, classical_bit=1),
            ],
        ),
        shots=128,
        seed=1,
    )
    amps = {e["basis"]: e["real"] for e in res_cz["statevector"]}
    assert amps["00"] == pytest.approx(0.5, abs=1e-6)
    assert amps["01"] == pytest.approx(0.5, abs=1e-6)
    assert amps["10"] == pytest.approx(0.5, abs=1e-6)
    assert amps["11"] == pytest.approx(-0.5, abs=1e-6)

    # 7. SWAP(0, 1) on |10> -> |01>
    res_swap = run_simulation(
        CircuitIR(
            qubits=2,
            classical_bits=2,
            operations=[
                GateOperation(gate="x", targets=[0]),
                GateOperation(gate="swap", targets=[0, 1]),
            ],
            measurements=[
                MeasurementOperation(qubit=0, classical_bit=0),
                MeasurementOperation(qubit=1, classical_bit=1),
            ],
        ),
        shots=128,
        seed=1,
    )
    assert res_swap["probabilities"]["01"] == pytest.approx(1.0, abs=1e-6)
    assert res_swap["counts"] == {"01": 128}

    # 8. Negative validation for cz self-control and swap duplicate target
    with pytest.raises(ValidationError):
        GateOperation(gate="cz", controls=[0], targets=[0])
    with pytest.raises(ValidationError):
        GateOperation(gate="swap", targets=[1, 1])


def test_qaoa_and_vqe_algorithms_verified():
    """Verify QAOA (2-node MaxCut) and VQE (2-qubit correlated ground state) from PDF Page 3."""
    qaoa = get_algorithm_by_slug("qaoa")
    assert qaoa is not None
    res_qaoa = run_simulation(CircuitIR.model_validate(qaoa["circuit_ir"]), shots=512, seed=42)
    assert res_qaoa["probabilities"]["01"] == pytest.approx(0.5, abs=1e-5)
    assert res_qaoa["probabilities"]["10"] == pytest.approx(0.5, abs=1e-5)
    assert res_qaoa["probabilities"]["00"] == pytest.approx(0.0, abs=1e-5)
    assert res_qaoa["probabilities"]["11"] == pytest.approx(0.0, abs=1e-5)

    vqe = get_algorithm_by_slug("vqe")
    assert vqe is not None
    res_vqe = run_simulation(CircuitIR.model_validate(vqe["circuit_ir"]), shots=512, seed=42)
    assert res_vqe["probabilities"]["01"] == pytest.approx(0.5, abs=1e-5)
    assert res_vqe["probabilities"]["10"] == pytest.approx(0.5, abs=1e-5)
    assert res_vqe["bloch_vectors"][0]["entangled"] is True
    assert res_vqe["bloch_vectors"][1]["entangled"] is True


def test_auth_negative_cases_and_prod_secret_guard(client):
    """Verify 401 unauthenticated, 401 tampered JWT, 409 duplicate email, and prod secret guard."""
    assert client.get("/api/v1/circuits").status_code == 401
    assert client.get("/api/v1/progress", headers={"Authorization": "Bearer invalid.jwt.token"}).status_code == 401

    r1 = client.post(
        "/api/v1/auth/register",
        json={"email": "dup@qlearn.ai", "full_name": "Dup User", "password": "Password123!"},
    )
    assert r1.status_code == 201
    r2 = client.post(
        "/api/v1/auth/register",
        json={"email": "dup@qlearn.ai", "full_name": "Dup User", "password": "Password123!"},
    )
    assert r2.status_code == 409

    with pytest.raises(ValidationError):
        Settings(environment="production", jwt_secret_key="qlearn-dev-secret-change-in-production-min-32-chars-2026")


def test_security_headers_and_sql_injection_safety(client):
    """Verify security headers and parameterized SQL query safety."""
    r = client.get("/health")
    assert r.headers.get("X-Content-Type-Options") == "nosniff"
    assert r.headers.get("X-Frame-Options") == "DENY"
    assert r.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"
    assert "X-Request-ID" in r.headers

    sqli = client.get("/api/v1/lessons/' OR '1'='1")
    assert sqli.status_code == 404


def test_mentor_cross_user_isolation_and_unrun_circuit_grounding(client):
    """Verify User B cannot pull User A's simulation into QT context, and unrun circuits are never fabricated."""
    reg_a = client.post(
        "/api/v1/auth/register",
        json={"email": "iso_a@qlearn.ai", "full_name": "Iso A", "password": "Password123!"},
    )
    reg_b = client.post(
        "/api/v1/auth/register",
        json={"email": "iso_b@qlearn.ai", "full_name": "Iso B", "password": "Password123!"},
    )
    h_a = {"Authorization": f"Bearer {reg_a.json()['access_token']}"}
    h_b = {"Authorization": f"Bearer {reg_b.json()['access_token']}"}

    ir = {"schema_version": 1, "qubits": 1, "classical_bits": 1, "operations": [{"gate": "h", "controls": [], "targets": [0], "parameters": []}], "measurements": [{"qubit": 0, "classical_bit": 0}]}
    sim_a = client.post("/api/v1/simulations", headers=h_a, json={"circuit": ir, "shots": 128}).json()

    qt_b = client.post(
        "/api/v1/mentor/chat",
        headers=h_b,
        json={"question": "Explain this simulation", "simulation_id": sim_a["simulation_id"]},
    )
    assert qt_b.status_code == 200
    assert qt_b.json()["grounded_on_simulation"] is False

    qt_unrun = client.post(
        "/api/v1/mentor/chat",
        json={"question": "What counts did I get?", "circuit_ir": ir, "run_if_missing": False},
    )
    assert qt_unrun.status_code == 200
    assert qt_unrun.json()["grounded_on_simulation"] is False
    assert "not been simulated yet" in qt_unrun.json()["answer"].lower()


def test_rate_limiter_enforces_429(client):
    """Verify sliding-window rate limiter rejects bursts with HTTP 429."""
    settings = get_settings()
    orig = settings.rate_limit_per_minute
    try:
        settings.rate_limit_per_minute = 3
        _rate_buckets.clear()
        assert client.get("/api/v1/algorithms").status_code == 200
        assert client.get("/api/v1/algorithms").status_code == 200
        assert client.get("/api/v1/algorithms").status_code == 200
        assert client.get("/api/v1/algorithms").status_code == 429
    finally:
        settings.rate_limit_per_minute = orig
        _rate_buckets.clear()
