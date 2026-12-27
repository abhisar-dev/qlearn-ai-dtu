"""QLearn AI FastAPI application entrypoint."""

from collections import defaultdict
from contextlib import asynccontextmanager
import logging
import time
import uuid

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import qiskit
import qiskit_aer
from sqlalchemy import text

from app.api.v1 import auth, learning_routes, quantum_routes
from app.core.config import get_settings
from app.core.database import Base, SessionLocal, engine
from app.db.seed import seed_database

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)
logger = logging.getLogger("qlearn.api")


# Simple in-process sliding-window rate limiter (per client IP)
_rate_buckets: dict[str, list[float]] = defaultdict(list)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="QLearn AI — AI-Based Interactive Quantum Algorithm Learning Platform (SIH26140)",
        lifespan=lifespan,
    )

    origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "X-Request-ID"],
    )

    @app.middleware("http")
    async def request_id_security_and_rate_limit(request: Request, call_next):
        req_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())

        # Sliding-window rate limit (bypassed for /health)
        if request.url.path != "/health":
            client_ip = request.client.host if request.client else "unknown"
            now = time.time()
            window_start = now - 60.0
            bucket = [t for t in _rate_buckets[client_ip] if t >= window_start]
            if len(bucket) >= settings.rate_limit_per_minute:
                return JSONResponse(
                    status_code=429,
                    content={
                        "detail": "Rate limit exceeded. Please wait before sending more requests.",
                        "request_id": req_id,
                    },
                    headers={"X-Request-ID": req_id},
                )
            bucket.append(now)
            _rate_buckets[client_ip] = bucket

        t0 = time.perf_counter()
        response: Response = await call_next(request)
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        response.headers["X-Request-ID"] = req_id
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        # Safe structured logging — never log bodies, passwords, tokens, or API keys
        logger.info(
            "req_id=%s method=%s path=%s status=%s duration_ms=%.2f",
            req_id,
            request.method,
            request.url.path,
            response.status_code,
            elapsed_ms,
        )
        return response

    @app.get("/health", tags=["System"])
    def health():
        db_ok = False
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            db_ok = True
        except Exception:
            db_ok = False
        return {
            "status": "ok" if db_ok else "degraded",
            "service": settings.app_name,
            "version": settings.app_version,
            "database_connected": db_ok,
            "database_dialect": engine.dialect.name,
            "qiskit_version": qiskit.__version__,
            "qiskit_aer_version": qiskit_aer.__version__,
            "max_qubits": settings.max_qubits,
            "max_shots": settings.max_shots,
        }

    app.include_router(auth.router, prefix="/api/v1")
    app.include_router(quantum_routes.router, prefix="/api/v1")
    app.include_router(learning_routes.router, prefix="/api/v1")

    return app


app = create_app()
