"""QLearn AI backend configuration with production JWT secret guard."""

import os
from functools import lru_cache
from pydantic import ConfigDict, model_validator
from pydantic_settings import BaseSettings

_DEFAULT_DEV_SECRET = "qlearn-dev-secret-change-in-production-min-32-chars-2026"


class Settings(BaseSettings):
    model_config = ConfigDict(env_file=".env", extra="ignore")

    app_name: str = "QLearn AI API"
    app_version: str = "1.0.0"
    environment: str = os.getenv("ENVIRONMENT", "development")

    # Database: PostgreSQL / Supabase preferred; SQLite fallback for local sandbox
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./qlearn_dev.db")

    # Auth / Security
    jwt_secret_key: str = os.getenv("JWT_SECRET_KEY", _DEFAULT_DEV_SECRET)
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = int(os.getenv("JWT_EXPIRE_MINUTES", "1440"))

    # CORS
    cors_origins: str = os.getenv(
        "CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
    )

    # Quantum Simulation Limits (NFR-02)
    max_qubits: int = int(os.getenv("MAX_QUBITS", "8"))
    max_operations: int = int(os.getenv("MAX_OPERATIONS", "128"))
    max_shots: int = int(os.getenv("MAX_SHOTS", "8192"))
    default_shots: int = int(os.getenv("DEFAULT_SHOTS", "1024"))
    max_code_length: int = int(os.getenv("MAX_CODE_LENGTH", "8000"))

    # Rate Limiting (requests per minute per IP)
    rate_limit_per_minute: int = int(os.getenv("RATE_LIMIT_PER_MINUTE", "120"))

    # AI Mentor (QT) Provider Configuration (server-side only)
    llm_provider: str = os.getenv("LLM_PROVIDER", "none")  # gemini | openai | none
    llm_api_key: str = os.getenv("LLM_API_KEY", "")
    llm_model: str = os.getenv("LLM_MODEL", "gemini-2.0-flash")
    llm_base_url: str = os.getenv("LLM_BASE_URL", "")

    @model_validator(mode="after")
    def validate_production_secret(self) -> "Settings":
        if self.environment.lower() == "production" and (
            self.jwt_secret_key == _DEFAULT_DEV_SECRET or len(self.jwt_secret_key) < 32
        ):
            raise ValueError(
                "Production environment requires a non-default JWT_SECRET_KEY of at least 32 characters."
            )
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
