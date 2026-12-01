from collections.abc import Generator
from fastapi import Request
from sqlalchemy.orm import Session

from app.config import Settings


def get_app_settings(request: Request) -> Settings:
    """Retrieve Settings instance bound to the FastAPI application state."""
    return request.app.state.settings


def get_db_session(request: Request) -> Generator[Session, None, None]:
    """Yield a SQLAlchemy session from the application's session factory."""
    session_factory = request.app.state.session_factory
    db = session_factory()
    try:
        yield db
    finally:
        db.close()
