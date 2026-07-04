"""Application configuration.

Centralizes environment-driven settings so nothing else in the codebase reads
``os.environ`` directly. Kept dependency-light (stdlib only) to avoid pulling in
``pydantic-settings`` for a handful of values.
"""

from __future__ import annotations

import os
from dataclasses import dataclass, field


def _split_csv(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


# Local development origins for the Vite (5173) and CRA (3000) dev servers.
_DEFAULT_ORIGINS = "http://localhost:5173,http://localhost:3000"


@dataclass(frozen=True)
class Settings:
    """Immutable application settings resolved once at import time."""

    project_name: str = "VectorShift Pipeline API"
    version: str = "1.0.0"
    # Explicit CORS allowlist — never ``*`` for credentialed browser requests.
    cors_origins: list[str] = field(
        default_factory=lambda: _split_csv(
            os.getenv("CORS_ORIGINS", _DEFAULT_ORIGINS)
        )
    )


settings = Settings()
