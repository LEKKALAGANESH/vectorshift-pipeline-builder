"""FastAPI application entrypoint.

Run locally with:

    uvicorn main:app --reload
"""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import pipelines
from app.core.config import settings

app = FastAPI(title=settings.project_name, version=settings.version)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(pipelines.router)


@app.get("/", tags=["health"])
def read_root() -> dict[str, str]:
    """Liveness ping."""
    return {"Ping": "Pong"}


@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    """Readiness/health probe."""
    return {"status": "ok", "version": settings.version}
