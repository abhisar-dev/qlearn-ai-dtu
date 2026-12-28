"""Tests resolving v1.2 technical limitations: PG DDL compile, H2 STO-3G VQE, full vernacular QT, env hygiene."""

from pathlib import Path
from sqlalchemy.dialects import postgresql
from sqlalchemy.schema import CreateTable

from app.core.database import Base
import app.models.models  # noqa: F401 — register all ORM tables


def test_all_tables_compile_cleanly_for_postgresql_dialect():
    pg = postgresql.dialect()
    tables = list(Base.metadata.sorted_tables)
    assert len(tables) >= 10
    for table in tables:
        ddl = str(CreateTable(table).compile(dialect=pg))
        assert f"CREATE TABLE {table.name}" in ddl
        assert "AUTOINCREMENT" not in ddl.upper()


def test_vqe_real_h2_sto3g_reaches_chemical_accuracy(client):
    resp = client.post(
        "/api/v1/algorithms/vqe/optimize",
        json={"hamiltonian_mode": "h2_sto3g", "max_iter": 60},
    )
    assert resp.status_code == 200, resp.text
    body = resp.json()
    assert body["hamiltonian_mode"] == "h2_sto3g"
    assert abs(body["exact_optimum"] - (-1.857275)) < 1e-4
    assert abs(body["optimal_value"] - body["exact_optimum"]) < 0.0016
    assert body["chemical_accuracy_met"] is True
    assert abs(body["total_molecular_energy_ha"] - (-1.137306)) < 0.002
    assert body["ground_state_fidelity"] >= 0.999
    assert body["converged"] is True


def test_vernacular_qt_localizes_full_body_offline(client):
    bell_ir = {
        "schema_version": 1,
        "qubits": 2,
        "classical_bits": 2,
        "operations": [
            {"gate": "h", "controls": [], "targets": [0], "parameters": []},
            {"gate": "cx", "controls": [0], "targets": [1], "parameters": []},
        ],
        "measurements": [],
    }
    sim = client.post("/api/v1/simulations", json={"circuit": bell_ir, "shots": 256, "seed": 42})
    assert sim.status_code == 200
    sim_id = sim.json()["simulation_id"]

    checks = {
        "hinglish": ("Aapka Active Circuit", "Asli finite-shot"),
        "hi": ("आपका सक्रिय सर्किट", "सत्यापित एन्टैंगलमेंट"),
        "bn": ("আপনার সক্রিয় সার্কিট", "যাচাইকৃত এনট্যাঙ্গলমেন্ট"),
        "ta": ("உங்கள் செயலில் உள்ள சர்க்கியூட்", "சரிபார்க்கப்பட்ட என்டாங்கிள்மென்ட்"),
    }
    for lang, (circuit_phrase, ent_phrase) in checks.items():
        r = client.post(
            "/api/v1/mentor/chat",
            json={
                "question": "Explain superposition and entanglement",
                "circuit_ir": bell_ir,
                "simulation_id": sim_id,
                "language": lang,
            },
        )
        assert r.status_code == 200, r.text
        ans = r.json()["answer"]
        assert circuit_phrase in ans, f"Missing localized circuit phrase for {lang}: {ans[:200]}"
        assert ent_phrase in ans, f"Missing localized entanglement phrase for {lang}: {ans[:200]}"


def test_env_example_and_compose_hygiene():
    root = Path(__file__).resolve().parents[2]
    env_example = (root / ".env.example").read_text(encoding="utf-8")
    assert "LLM_PROVIDER" in env_example
    assert "LLM_API_KEY" in env_example
    compose = (root / "docker-compose.yml").read_text(encoding="utf-8")
    assert "services:" in compose
    assert "postgres" in compose.lower()


def test_cookie_secure_consistent_in_staging_and_strict_endpoint_schemas(client, monkeypatch):
    from types import SimpleNamespace
    from fastapi import Response
    from app.api.v1 import auth as auth_mod

    # _set_auth_cookie and _clear_auth_cookie must both emit Secure in staging/prod
    for env_name, expected_secure in [("development", False), ("test", False), ("staging", True), ("production", True)]:
        fake_settings = SimpleNamespace(
            environment=env_name,
            cookie_secure=False,
            auth_cookie_name="qlearn_session",
            jwt_expire_minutes=60,
        )
        monkeypatch.setattr(auth_mod, "get_settings", lambda s=fake_settings: s)
        r_set = Response()
        auth_mod._set_auth_cookie(r_set, "tok")
        r_clr = Response()
        auth_mod._clear_auth_cookie(r_clr)
        assert ("Secure" in r_set.headers["set-cookie"]) is expected_secure
        assert ("Secure" in r_clr.headers["set-cookie"]) is expected_secure

    # Code Lab / Algorithm endpoints reject bool shots, negative/huge seeds, invalid hamiltonian_mode
    assert client.post("/api/v1/code/parse", json={"code": "qc = QuantumCircuit(1)\nqc.h(0)", "shots": True}).status_code == 422
    assert client.post("/api/v1/code/parse", json={"code": "qc = QuantumCircuit(1)\nqc.h(0)", "seed": -1}).status_code == 422
    assert client.post("/api/v1/algorithms/deutsch-jozsa/verify", json={"shots": True, "seed": 42}).status_code == 422
    assert client.post("/api/v1/algorithms/deutsch-jozsa/verify", json={"shots": 128, "seed": -5}).status_code == 422
    assert client.post("/api/v1/algorithms/vqe/optimize", json={"hamiltonian_mode": "unknown"}).status_code == 422
    assert client.post("/api/v1/algorithms/vqe/optimize", json={"max_iter": True}).status_code == 422
