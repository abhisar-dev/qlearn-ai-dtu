"""Add opt-in public_passport_enabled column to users.

Revision ID: 0003_add_public_passport_flag
Revises: 0002_reconcile_indexes_and_ttl
Create Date: 2026-12-28
"""

from alembic import op
import sqlalchemy as sa

revision = "0003_add_public_passport_flag"
down_revision = "0002_reconcile_indexes_and_ttl"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("users") as batch_op:
        batch_op.add_column(
            sa.Column("public_passport_enabled", sa.Boolean(), nullable=False, server_default=sa.false())
        )


def downgrade() -> None:
    with op.batch_alter_table("users") as batch_op:
        batch_op.drop_column("public_passport_enabled")
