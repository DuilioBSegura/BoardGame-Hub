from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import Settings, get_settings
from app.database import Base, create_db_engine, create_session_factory
from app.routers import auth, categories, games, users
from app.seed import migrate_legacy_game_categories, seed_initial_admin, seed_initial_categories


def create_app(settings_override: Settings | None = None) -> FastAPI:
    """Create and configure the FastAPI application instance."""
    settings = settings_override or get_settings()
    settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    engine = create_db_engine(settings.DATABASE_URL)
    session_factory = create_session_factory(engine)

    @asynccontextmanager
    async def lifespan(application: FastAPI):
        Base.metadata.create_all(bind=engine)
        with session_factory() as db:
            seed_initial_admin(db, settings)
            seed_initial_categories(db)
            migrate_legacy_game_categories(db)
        yield
        engine.dispose()

    application = FastAPI(title=settings.APP_NAME, lifespan=lifespan)
    application.state.settings = settings
    application.state.engine = engine
    application.state.session_factory = session_factory

    if settings.CORS_ORIGINS:
        application.add_middleware(
            CORSMiddleware,
            allow_origins=settings.CORS_ORIGINS,
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

    application.include_router(auth.router)
    application.include_router(categories.router)
    application.include_router(games.router)
    application.include_router(users.router)

    @application.get("/api/health", tags=["health"])
    def healthcheck() -> dict[str, str]:
        return {"status": "ok"}

    application.mount("/uploads", StaticFiles(directory=str(settings.UPLOAD_DIR)), name="uploads")

    static_dir = settings.STATIC_DIR
    if static_dir.is_dir() and (static_dir / "index.html").is_file():
        assets_dir = static_dir / "assets"
        if assets_dir.is_dir():
            application.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

        resolved_static = static_dir.resolve()

        @application.get("/{full_path:path}", include_in_schema=False)
        def serve_spa(full_path: str) -> FileResponse:
            if full_path == "api" or full_path.startswith(("api/", "uploads/")):
                raise HTTPException(status_code=404, detail="Not Found")

            if full_path:
                candidate = (resolved_static / full_path).resolve()
                if candidate.parent == resolved_static or resolved_static in candidate.parents:
                    if candidate.is_file():
                        return FileResponse(candidate)

            return FileResponse(resolved_static / "index.html")

    return application


app = create_app()
