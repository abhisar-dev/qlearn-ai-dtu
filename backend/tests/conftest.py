"""Pytest fixtures for QLearn AI backend tests with isolated test database."""

import os
import tempfile
import pytest
from fastapi.testclient import TestClient

# Configure isolated test SQLite DB before importing app
_tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp_db.close()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db.name}"
os.environ["RATE_LIMIT_PER_MINUTE"] = "1000"

from app.main import app, _rate_buckets  # noqa: E402
from app.core.database import Base, engine, SessionLocal  # noqa: E402
from app.db.seed import seed_database  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield
    Base.metadata.drop_all(bind=engine)
    try:
        os.unlink(_tmp_db.name)
    except OSError:
        pass


@pytest.fixture()
def client():
    _rate_buckets.clear()
    with TestClient(app) as c:
        yield c
