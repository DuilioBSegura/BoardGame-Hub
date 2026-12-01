from collections.abc import Generator
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


@pytest.fixture()
def client(tmp_path: Path) -> Generator[TestClient, None, None]:
    """Provide an isolated FastAPI TestClient backed by a temporary SQLite database."""
    db_path = tmp_path / "test.db"
    upload_dir = tmp_path / "uploads"
    static_dir = tmp_path / "static"

    settings = Settings(
        DATABASE_URL=f"sqlite:///{db_path}",
        UPLOAD_DIR=upload_dir,
        STATIC_DIR=static_dir,
        JWT_SECRET_KEY="test-secret-key-at-least-32-bytes-long",
        ADMIN_USERNAME="admin",
        ADMIN_PASSWORD="AdminPassword123",
        COOKIE_SECURE=False,
        CORS_ORIGINS=[],
    )
    app = create_app(settings_override=settings)
    with TestClient(app) as test_client:
        yield test_client


def auth_headers_for(client: TestClient, username: str, password: str) -> dict[str, str]:
    """Authenticate and return Authorization Bearer headers."""
    res = client.post("/api/auth/login", json={"username": username, "password": password})
    assert res.status_code == 200, res.text
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def admin_headers(client: TestClient) -> dict[str, str]:
    """Return Bearer headers for the seeded admin account."""
    return auth_headers_for(client, "admin", "AdminPassword123")


@pytest.fixture()
def regular_user_headers(client: TestClient, admin_headers: dict[str, str]) -> dict[str, str]:
    """Create a regular user via admin API and return its Bearer headers."""
    res = client.post(
        "/api/users",
        headers=admin_headers,
        json={"username": "jogador", "password": "UserPassword123", "role": "user"},
    )
    assert res.status_code == 201, res.text
    return auth_headers_for(client, "jogador", "UserPassword123")
