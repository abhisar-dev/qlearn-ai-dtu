"""Quantum endpoints: Simulations, Saved Circuits CRUD, Safe Code Lab, Algorithms, and QT Mentor."""

from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, get_optional_user
from app.models.models import (
    Lesson,
    MentorConversation,
    SavedCircuit,
    SimulationRecord,
    User,
)
from app.quantum.algorithms import ALGORITHMS_CATALOG, get_algorithm_by_slug
from app.quantum.circuit_ir import CircuitIR, SimulationRequest
from app.quantum.code_parser import CodeParseError, parse_qiskit_dsl
from app.quantum.mentor import generate_mentor_response
from app.quantum.simulator import run_simulation

router = APIRouter(tags=["Quantum"])


# ---------- Simulations ----------

@router.post("/simulations")
def create_simulation(
    payload: SimulationRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    try:
        result = run_simulation(
            ir=payload.circuit, shots=payload.shots, seed=payload.seed
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    record = SimulationRecord(
        user_id=current_user.id if current_user else None,
        circuit_ir=payload.circuit.model_dump(),
        shots=payload.shots,
        result_payload=result,
        runtime_ms=result["metadata"]["runtime_ms"],
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return {"simulation_id": record.id, "circuit": payload.circuit.model_dump(), "result": result}


@router.get("/simulations/{simulation_id}")
def get_simulation(
    simulation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = db.query(SimulationRecord).filter(SimulationRecord.id == simulation_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Simulation not found.")
    if rec.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied to this simulation record.")
    return {
        "simulation_id": rec.id,
        "circuit": rec.circuit_ir,
        "shots": rec.shots,
        "result": rec.result_payload,
        "created_at": rec.created_at.isoformat() if rec.created_at else None,
    }


# ---------- Saved Circuits CRUD (Owner-Enforced) ----------

class CircuitCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    description: str = Field(default="", max_length=1000)
    circuit_ir: CircuitIR
    tags: List[str] = Field(default_factory=list)


class CircuitUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=150)
    description: Optional[str] = Field(default=None, max_length=1000)
    circuit_ir: Optional[CircuitIR] = None
    tags: Optional[List[str]] = None


def _circuit_dict(c: SavedCircuit) -> dict:
    return {
        "id": c.id,
        "name": c.name,
        "description": c.description,
        "circuit_ir": c.circuit_ir,
        "qubits": c.qubits,
        "gate_count": c.gate_count,
        "tags": c.tags or [],
        "created_at": c.created_at.isoformat() if c.created_at else None,
        "updated_at": c.updated_at.isoformat() if c.updated_at else None,
    }


@router.post("/circuits", status_code=status.HTTP_201_CREATED)
def save_circuit(
    payload: CircuitCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = SavedCircuit(
        user_id=current_user.id,
        name=payload.name.strip(),
        description=payload.description.strip(),
        circuit_ir=payload.circuit_ir.model_dump(),
        qubits=payload.circuit_ir.qubits,
        gate_count=len(payload.circuit_ir.operations),
        tags=payload.tags[:10],
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return _circuit_dict(item)


@router.get("/circuits")
def list_circuits(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(SavedCircuit)
        .filter(SavedCircuit.user_id == current_user.id)
        .order_by(SavedCircuit.updated_at.desc())
        .all()
    )
    return {"circuits": [_circuit_dict(r) for r in rows]}


@router.get("/circuits/{circuit_id}")
def get_circuit(
    circuit_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(SavedCircuit).filter(SavedCircuit.id == circuit_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Saved circuit not found.")
    if item.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You do not have permission to access this circuit.")
    return _circuit_dict(item)


@router.put("/circuits/{circuit_id}")
def update_circuit(
    circuit_id: str,
    payload: CircuitUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(SavedCircuit).filter(SavedCircuit.id == circuit_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Saved circuit not found.")
    if item.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You do not have permission to modify this circuit.")

    if payload.name is not None:
        item.name = payload.name.strip()
    if payload.description is not None:
        item.description = payload.description.strip()
    if payload.circuit_ir is not None:
        item.circuit_ir = payload.circuit_ir.model_dump()
        item.qubits = payload.circuit_ir.qubits
        item.gate_count = len(payload.circuit_ir.operations)
    if payload.tags is not None:
        item.tags = payload.tags[:10]

    db.commit()
    db.refresh(item)
    return _circuit_dict(item)


@router.delete("/circuits/{circuit_id}")
def delete_circuit(
    circuit_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(SavedCircuit).filter(SavedCircuit.id == circuit_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Saved circuit not found.")
    if item.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You do not have permission to delete this circuit.")
    db.delete(item)
    db.commit()
    return {"status": "deleted", "id": circuit_id}


# ---------- Safe Code Lab Parser ----------

class CodeParseRequest(BaseModel):
    code: str = Field(min_length=1, max_length=8000)
    run_simulation: bool = False
    shots: int = Field(default=1024, ge=1, le=8192)
    seed: Optional[int] = None


@router.post("/code/parse")
def parse_code(payload: CodeParseRequest):
    try:
        ir, warnings = parse_qiskit_dsl(payload.code)
    except CodeParseError as exc:
        raise HTTPException(
            status_code=422,
            detail={
                "message": exc.message,
                "line": exc.line,
                "col": exc.col,
            },
        )

    response: Dict[str, Any] = {
        "valid": True,
        "circuit_ir": ir.model_dump(),
        "warnings": warnings,
        "environment_notice": "Safe AST-parsed Qiskit-like DSL (arbitrary Python execution is disabled).",
    }
    if payload.run_simulation:
        response["simulation"] = run_simulation(ir=ir, shots=payload.shots, seed=payload.seed)
    return response


# ---------- Algorithms Explorer ----------

@router.get("/algorithms")
def list_algorithms():
    return {
        "algorithms": [
            {
                "slug": a["slug"],
                "title": a["title"],
                "difficulty": a["difficulty"],
                "category": a["category"],
                "qubits": a["qubits"],
                "summary": a["summary"],
            }
            for a in ALGORITHMS_CATALOG
        ]
    }


@router.get("/algorithms/{slug}")
def get_algorithm(slug: str):
    alg = get_algorithm_by_slug(slug)
    if not alg:
        raise HTTPException(status_code=404, detail="Algorithm not found.")
    return alg


# ---------- QT AI Quantum Mentor ----------

class MentorChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    learner_level: Optional[str] = None
    lesson_slug: Optional[str] = None
    circuit_ir: Optional[Dict[str, Any]] = None
    simulation_id: Optional[str] = None
    run_if_missing: bool = False


@router.post("/mentor/chat")
async def mentor_chat(
    payload: MentorChatRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    level = payload.learner_level or (current_user.learner_level if current_user else "beginner")
    if level not in {"beginner", "intermediate", "advanced"}:
        level = "beginner"

    lesson_title: Optional[str] = None
    if payload.lesson_slug:
        lesson = db.query(Lesson).filter(Lesson.slug == payload.lesson_slug).first()
        if lesson:
            lesson_title = lesson.title

    validated_ir: Optional[CircuitIR] = None
    validation_error: Optional[str] = None
    if payload.circuit_ir is not None:
        try:
            validated_ir = CircuitIR.model_validate(payload.circuit_ir)
        except Exception as exc:
            validation_error = str(exc)

    sim_result: Optional[Dict[str, Any]] = None
    if payload.simulation_id:
        rec = db.query(SimulationRecord).filter(SimulationRecord.id == payload.simulation_id).first()
        # Enforce ownership so a user cannot leak another user's simulation into QT context
        if rec and (rec.user_id is None or (current_user and rec.user_id == current_user.id)):
            sim_result = rec.result_payload
            if validated_ir is None:
                try:
                    validated_ir = CircuitIR.model_validate(rec.circuit_ir)
                except Exception:
                    pass
    elif validated_ir is not None and payload.run_if_missing:
        sim_result = run_simulation(validated_ir, shots=1024)

    reply = await generate_mentor_response(
        question=payload.question,
        learner_level=level,
        lesson_title=lesson_title,
        circuit=validated_ir,
        simulation_result=sim_result,
        validation_error=validation_error,
    )

    conv = MentorConversation(
        user_id=current_user.id if current_user else None,
        question=payload.question[:500],
        response=reply["answer"],
        mode=reply["mode"],
        context_summary={
            "lesson_slug": payload.lesson_slug,
            "has_circuit": validated_ir is not None,
            "grounded_on_simulation": reply["grounded_on_simulation"],
        },
    )
    db.add(conv)
    db.commit()

    return reply
