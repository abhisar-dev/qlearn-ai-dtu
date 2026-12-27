"""Reconcile missing ORM indexes and add revoked_tokens.expires_at TTL column.

Revision ID: 0002_reconcile_indexes_and_ttl
Revises: 0001_initial_schema
Create Date: 2026-12-27
"""

from alembic import op
import sqlalchemy as sa

revision = "0002_reconcile_indexes_and_ttl"
down_revision = "0001_initial_schema"
branch_labels = None
depends_on = None


_INDEXES = [
    ("ix_lessons_slug", "lessons", ["slug"], True),
    ("ix_lessons_order_index", "lessons", ["order_index"], False),
    ("ix_user_progress_user_id", "user_progress", ["user_id"], False),
    ("ix_user_progress_lesson_slug", "user_progress", ["lesson_slug"], False),
    ("ix_saved_circuits_user_id", "saved_circuits", ["user_id"], False),
    ("ix_simulation_records_user_id", "simulation_records", ["user_id"], False),
    ("ix_quizzes_slug", "quizzes", ["slug"], True),
    ("ix_quiz_attempts_user_id", "quiz_attempts", ["user_id"], False),
    ("ix_quiz_attempts_quiz_slug", "quiz_attempts", ["quiz_slug"], False),
    ("ix_challenges_slug", "challenges", ["slug"], True),
    ("ix_challenge_attempts_user_id", "challenge_attempts", ["user_id"], False),
    ("ix_challenge_attempts_challenge_slug", "challenge_attempts", ["challenge_slug"], False),
    ("ix_mentor_conversations_user_id", "mentor_conversations", ["user_id"], False),
]


def upgrade() -> None:
    with op.batch_alter_table("revoked_tokens") as batch_op:
        batch_op.add_column(sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True))
    op.create_index("ix_revoked_tokens_expires_at", "revoked_tokens", ["expires_at"], unique=False)

    for name, table, cols, unique in _INDEXES:
        op.create_index(name, table, cols, unique=unique)


def downgrade() -> None:
    for name, table, _cols, _unique in reversed(_INDEXES):
        op.drop_index(name, table_name=table)

    op.drop_index("ix_revoked_tokens_expires_at", table_name="revoked_tokens")
    with op.batch_alter_table("revoked_tokens") as batch_op:
        batch_op.drop_column("expires_at")
