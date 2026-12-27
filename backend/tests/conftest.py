"""Pytest fixtures for QLearn AI backend tests with Alembic-migrated isolated test DB."""

import os
from pathlib import Path
import tempfile
import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient

# Configure isolated test SQLite DB before importing app
_tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp_db.close()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db.name}"
os.environ["RATE_LIMIT_PER_MINUTE"] = "1000"
os.environ["AUTH_RATE_LIMIT_PER_MINUTE"] = "1000"
os.environ["SIMULATION_RATE_LIMIT_PER_MINUTE"] = "1000"
os.environ["MENTOR_RATE_LIMIT_PER_MINUTE"] = "1000"
os.environ["AUTO_CREATE_TABLES"] = "false"

from app.main import app, reset_rate_limiter  # noqa: E402
from app.core.database import engine, SessionLocal  # noqa: E402
from app.db.seed import seed_database  # noqa: E402


def _alembic_config() -> Config:
    backend_dir = Path(__file__).resolve().parent.parent
    cfg = Config(str(backend_dir / "alembic.ini"))
    cfg.set_main_option("script_location", str(backend_dir / "alembic"))
    return cfg


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    cfg = _alembic_config()
    command.upgrade(cfg, "head")
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield
    command.downgrade(cfg, "base")
    engine.dispose()
    try:
        os.unlink(_tmp_db.name)
    except OSError:
        pass


@pytest.fixture()
def client():
    reset_rate_limiter()
    with TestClient(app) as c:
        yield c
