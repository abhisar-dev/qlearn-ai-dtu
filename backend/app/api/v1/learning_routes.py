"""Learning endpoints: Lessons, Progress & Recommendations, Quizzes, and Circuit Challenges."""

from datetime import datetime, timezone
from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, get_optional_user
from app.models.models import (
    Challenge,
    ChallengeAttempt,
    Lesson,
    Quiz,
    QuizAttempt,
    SavedCircuit,
    User,
    UserProgress,
)
from app.quantum.circuit_ir import CircuitIR
from app.quantum.simulator import run_simulation

router = APIRouter(tags=["Learning"])


# ---------- Lessons ----------

@router.get("/lessons")
def list_lessons(
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    lessons = db.query(Lesson).order_by(Lesson.order_index.asc()).all()
    progress_map: Dict[str, str] = {}
    if current_user:
        rows = db.query(UserProgress).filter(UserProgress.user_id == current_user.id).all()
        progress_map = {r.lesson_slug: r.status for r in rows}

    return {
        "lessons": [
            {
                "id": l.id,
                "slug": l.slug,
                "order_index": l.order_index,
                "title": l.title,
                "difficulty": l.difficulty,
                "duration_minutes": l.duration_minutes,
                "objective": l.objective,
                "status": progress_map.get(l.slug, "not_started"),
            }
            for l in lessons
        ]
    }


@router.get("/lessons/{slug_or_id}")
def get_lesson(
    slug_or_id: str,
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    lesson = (
        db.query(Lesson)
        .filter((Lesson.slug == slug_or_id) | (Lesson.id == slug_or_id))
        .first()
    )
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found.")

    status_val = "not_started"
    kc_passed = False
    if current_user:
        prog = (
            db.query(UserProgress)
            .filter(
                UserProgress.user_id == current_user.id,
                UserProgress.lesson_slug == lesson.slug,
            )
            .first()
        )
        if prog:
            status_val = prog.status
            kc_passed = prog.knowledge_check_passed

    # Strip correct_index? Keep lesson knowledge check self-paced or validate via progress endpoint
    return {
        "id": lesson.id,
        "slug": lesson.slug,
        "order_index": lesson.order_index,
        "title": lesson.title,
        "difficulty": lesson.difficulty,
        "duration_minutes": lesson.duration_minutes,
        "objective": lesson.objective,
        "intro": lesson.intro,
        "concept_explanation": lesson.concept_explanation,
        "math_explanation": lesson.math_explanation,
        "analogy_vs_math_note": lesson.analogy_vs_math_note,
        "practical_example": lesson.practical_example,
        "misconceptions": lesson.misconceptions or [],
        "knowledge_check": lesson.knowledge_check,
        "starter_circuit": lesson.starter_circuit,
        "status": status_val,
        "knowledge_check_passed": kc_passed,
    }


# ---------- Progress & Explainable Recommendations ----------

class ProgressUpdateRequest(BaseModel):
    lesson_slug: str
    status: str = Field(default="completed")  # in_progress | completed
    knowledge_check_passed: Optional[bool] = None
    learner_level: Optional[str] = None


@router.get("/progress")
def get_progress(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    lessons = db.query(Lesson).order_by(Lesson.order_index.asc()).all()
    progress_rows = (
        db.query(UserProgress)
        .filter(UserProgress.user_id == current_user.id)
        .order_by(UserProgress.last_accessed_at.desc())
        .all()
    )
    completed_slugs = {r.lesson_slug for r in progress_rows if r.status == "completed"}

    quiz_attempts = (
        db.query(QuizAttempt)
        .filter(QuizAttempt.user_id == current_user.id)
        .order_by(QuizAttempt.created_at.desc())
        .all()
    )
    challenge_attempts = (
        db.query(ChallengeAttempt)
        .filter(ChallengeAttempt.user_id == current_user.id)
        .order_by(ChallengeAttempt.created_at.desc())
        .all()
    )
    saved_circuits_count = (
        db.query(SavedCircuit).filter(SavedCircuit.user_id == current_user.id).count()
    )

    passed_challenges = {c.challenge_slug for c in challenge_attempts if c.passed}
    avg_quiz = (
        round(sum(a.percentage for a in quiz_attempts) / len(quiz_attempts), 1)
        if quiz_attempts
        else None
    )

    # Explainable rule-based personalized recommendations grounded in real DB activity
    recommendations: List[dict] = []
    next_lesson = next((l for l in lessons if l.slug not in completed_slugs), None)
    if next_lesson:
        recommendations.append(
            {
                "type": "lesson",
                "title": f"Continue Lesson {next_lesson.order_index}: {next_lesson.title}",
                "href": f"/learn/{next_lesson.slug}",
                "reason": f"You have completed {len(completed_slugs)} of {len(lessons)} lessons; this is the next step in the curriculum.",
            }
        )

    low_quizzes = [a for a in quiz_attempts if a.percentage < 75.0]
    if low_quizzes:
        weakest = low_quizzes[0]
        recommendations.append(
            {
                "type": "quiz_review",
                "title": f"Review & Retake Quiz: {weakest.quiz_slug.replace('-', ' ').title()}",
                "href": "/quizzes",
                "reason": f"Your recent score was {weakest.percentage:.0f}%. Revisiting this topic will strengthen fundamentals.",
            }
        )
    elif len(completed_slugs) >= 3 and len(quiz_attempts) == 0:
        recommendations.append(
            {
                "type": "quiz",
                "title": "Take the Quantum Fundamentals Checkpoint",
                "href": "/quizzes",
                "reason": "You have completed 3+ lessons and haven't taken a checkpoint quiz yet.",
            }
        )

    if saved_circuits_count == 0:
        recommendations.append(
            {
                "type": "circuit_lab",
                "title": "Build & Save Your First Bell State in Circuit Lab",
                "href": "/circuit-lab",
                "reason": "You have 0 saved circuits. Hands-on simulation reinforces superposition and entanglement.",
            }
        )
    elif len(passed_challenges) < 4:
        recommendations.append(
            {
                "type": "challenge",
                "title": "Try a Hands-On Circuit Challenge",
                "href": "/quizzes",
                "reason": f"You have passed {len(passed_challenges)} of 4 verified Qiskit circuit challenges.",
            }
        )

    return {
        "user": {
            "id": current_user.id,
            "full_name": current_user.full_name,
            "learner_level": current_user.learner_level,
        },
        "summary": {
            "lessons_completed": len(completed_slugs),
            "total_lessons": len(lessons),
            "completion_percentage": round(
                (len(completed_slugs) / len(lessons) * 100.0) if lessons else 0.0, 1
            ),
            "saved_circuits": saved_circuits_count,
            "quizzes_taken": len(quiz_attempts),
            "average_quiz_score": avg_quiz,
            "challenges_passed": len(passed_challenges),
        },
        "lesson_progress": [
            {
                "lesson_slug": r.lesson_slug,
                "status": r.status,
                "knowledge_check_passed": r.knowledge_check_passed,
                "last_accessed_at": r.last_accessed_at.isoformat() if r.last_accessed_at else None,
                "completed_at": r.completed_at.isoformat() if r.completed_at else None,
            }
            for r in progress_rows
        ],
        "recent_quiz_attempts": [
            {
                "id": a.id,
                "quiz_slug": a.quiz_slug,
                "score": a.score,
                "total_questions": a.total_questions,
                "percentage": a.percentage,
                "created_at": a.created_at.isoformat() if a.created_at else None,
            }
            for a in quiz_attempts[:10]
        ],
        "recommendations": recommendations,
    }


@router.put("/progress")
def update_progress(
    payload: ProgressUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.status not in {"in_progress", "completed"}:
        raise HTTPException(status_code=422, detail="status must be 'in_progress' or 'completed'.")
    lesson = db.query(Lesson).filter(Lesson.slug == payload.lesson_slug).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found.")

    now = datetime.now(timezone.utc)
    prog = (
        db.query(UserProgress)
        .filter(
            UserProgress.user_id == current_user.id,
            UserProgress.lesson_slug == payload.lesson_slug,
        )
        .first()
    )
    if not prog:
        prog = UserProgress(
            user_id=current_user.id,
            lesson_slug=payload.lesson_slug,
            status=payload.status,
            knowledge_check_passed=bool(payload.knowledge_check_passed),
            last_accessed_at=now,
            completed_at=now if payload.status == "completed" else None,
        )
        db.add(prog)
    else:
        prog.status = payload.status
        prog.last_accessed_at = now
        if payload.knowledge_check_passed is not None:
            prog.knowledge_check_passed = payload.knowledge_check_passed
        if payload.status == "completed" and prog.completed_at is None:
            prog.completed_at = now

    if payload.learner_level in {"beginner", "intermediate", "advanced"}:
        current_user.learner_level = payload.learner_level

    db.commit()
    return {
        "lesson_slug": prog.lesson_slug,
        "status": prog.status,
        "knowledge_check_passed": prog.knowledge_check_passed,
    }


# ---------- Quizzes (Backend-Only Grading) ----------

@router.get("/quizzes")
def list_quizzes(db: Session = Depends(get_db)):
    quizzes = db.query(Quiz).all()
    # Never expose correct_index to the frontend before submission!
    return {
        "quizzes": [
            {
                "id": q.id,
                "slug": q.slug,
                "title": q.title,
                "topic": q.topic,
                "difficulty": q.difficulty,
                "description": q.description,
                "questions": [
                    {
                        "id": item["id"],
                        "prompt": item["prompt"],
                        "options": item["options"],
                    }
                    for item in q.questions
                ],
            }
            for q in quizzes
        ]
    }


class QuizAttemptRequest(BaseModel):
    answers: Dict[str, int]


@router.post("/quizzes/{slug_or_id}/attempts")
def submit_quiz_attempt(
    slug_or_id: str,
    payload: QuizAttemptRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    quiz = (
        db.query(Quiz)
        .filter((Quiz.slug == slug_or_id) | (Quiz.id == slug_or_id))
        .first()
    )
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found.")

    questions = quiz.questions or []
    valid_qids = {q["id"] for q in questions}
    if not payload.answers or not set(payload.answers.keys()).issubset(valid_qids):
        raise HTTPException(
            status_code=422, detail="Submitted answers contain invalid or empty question IDs."
        )

    score = 0
    feedback = []
    for q in questions:
        qid = q["id"]
        submitted_idx = payload.answers.get(qid)
        if submitted_idx is not None and (
            not isinstance(submitted_idx, int)
            or submitted_idx < 0
            or submitted_idx >= len(q["options"])
        ):
            raise HTTPException(
                status_code=422, detail=f"Invalid option index for question '{qid}'."
            )
        is_correct = submitted_idx == q["correct_index"]
        if is_correct:
            score += 1
        feedback.append(
            {
                "question_id": qid,
                "submitted_index": submitted_idx,
                "correct_index": q["correct_index"],
                "correct": is_correct,
                "explanation": q["explanation"],
            }
        )

    total = len(questions)
    pct = round((score / total) * 100.0, 1) if total > 0 else 0.0

    attempt = QuizAttempt(
        user_id=current_user.id,
        quiz_slug=quiz.slug,
        submitted_answers=payload.answers,
        score=score,
        total_questions=total,
        percentage=pct,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    return {
        "attempt_id": attempt.id,
        "quiz_slug": quiz.slug,
        "score": score,
        "total_questions": total,
        "percentage": pct,
        "feedback": feedback,
    }


# ---------- Hands-On Quantum Circuit Challenges ----------

@router.get("/challenges")
def list_challenges(db: Session = Depends(get_db)):
    challenges = db.query(Challenge).all()
    return {
        "challenges": [
            {
                "id": c.id,
                "slug": c.slug,
                "title": c.title,
                "difficulty": c.difficulty,
                "topic": c.topic,
                "description": c.description,
                "required_qubits": c.required_qubits,
                "target_probabilities": c.target_probabilities,
                "hint": c.hint,
            }
            for c in challenges
        ]
    }


class ChallengeAttemptRequest(BaseModel):
    circuit_ir: CircuitIR


@router.post("/challenges/{slug_or_id}/attempts")
def submit_challenge_attempt(
    slug_or_id: str,
    payload: ChallengeAttemptRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    challenge = (
        db.query(Challenge)
        .filter((Challenge.slug == slug_or_id) | (Challenge.id == slug_or_id))
        .first()
    )
    if not challenge:
        raise HTTPException(status_code=404, detail="Challenge not found.")

    if payload.circuit_ir.qubits != challenge.required_qubits:
        raise HTTPException(
            status_code=422,
            detail=f"This challenge requires exactly {challenge.required_qubits} qubit(s).",
        )

    sim_result = run_simulation(payload.circuit_ir, shots=1024, seed=42)
    actual_probs = sim_result["probabilities"]

    mismatches = []
    for basis, expected_p in challenge.target_probabilities.items():
        actual_p = actual_probs.get(basis, 0.0)
        if abs(actual_p - expected_p) > challenge.tolerance:
            mismatches.append(
                f"|{basis}⟩ expected {expected_p*100:.1f}%, got {actual_p*100:.1f}%"
            )

    passed = len(mismatches) == 0
    feedback = (
        "Challenge passed! Your circuit's Qiskit statevector matches the target probability distribution."
        if passed
        else "Not quite yet: " + "; ".join(mismatches)
    )

    attempt = ChallengeAttempt(
        user_id=current_user.id,
        challenge_slug=challenge.slug,
        submitted_circuit=payload.circuit_ir.model_dump(),
        passed=passed,
        feedback=feedback,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    return {
        "attempt_id": attempt.id,
        "challenge_slug": challenge.slug,
        "passed": passed,
        "feedback": feedback,
        "actual_probabilities": actual_probs,
    }
