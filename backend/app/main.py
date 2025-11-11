from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as api_router
from app.dependencies import get_settings_dep


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings_dep()
    app.state.settings = settings
    yield


def create_app() -> FastAPI:
    app = FastAPI(
        title="Interactive Document Q&A",
        version="1.0.0",
        lifespan=lifespan,
    )

    settings = get_settings_dep()
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(api_router, prefix="/api")
    return app


app = create_app()

