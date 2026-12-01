import sqlite3
from pathlib import Path
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


def test_seeded_categories_and_admin_crud(
    client: TestClient,
    admin_headers: dict[str, str],
    regular_user_headers: dict[str, str],
) -> None:
    list_res = client.get("/api/categories", headers=regular_user_headers)
    assert list_res.status_code == 200
    names = [c["name"] for c in list_res.json()]
    assert len(names) >= 14
    assert "Estratégia" in names
    assert "Deckbuilding" in names

    # Regular user cannot create or delete categories
    forbidden_create = client.post(
        "/api/categories",
        headers=regular_user_headers,
        json={"name": "Wargame"},
    )
    assert forbidden_create.status_code == 403

    # Admin creates new category
    create_res = client.post(
        "/api/categories",
        headers=admin_headers,
        json={"name": "  Wargame   Histórico "},
    )
    assert create_res.status_code == 201
    created = create_res.json()
    assert created["name"] == "Wargame Histórico"

    # Case-insensitive duplicate returns 409
    dup_res = client.post(
        "/api/categories",
        headers=admin_headers,
        json={"name": "wargame histórico"},
    )
    assert dup_res.status_code == 409

    # Regular user cannot delete
    forbidden_delete = client.delete(
        f"/api/categories/{created['id']}",
        headers=regular_user_headers,
    )
    assert forbidden_delete.status_code == 403

    # Cannot delete category currently linked to a game
    game_res = client.post(
        "/api/games",
        headers=admin_headers,
        json={
            "title": "Memoir 44",
            "description": "",
            "min_players": 2,
            "max_players": 2,
            "play_time_minutes": 45,
            "min_age": 8,
            "categories": ["Wargame Histórico"],
            "complexity": "light",
            "cover_image": None,
        },
    )
    assert game_res.status_code == 201
    in_use_delete = client.delete(f"/api/categories/{created['id']}", headers=admin_headers)
    assert in_use_delete.status_code == 409

    # After removing game, category can be deleted
    assert client.delete(f"/api/games/{game_res.json()['id']}", headers=admin_headers).status_code == 204
    del_res = client.delete(f"/api/categories/{created['id']}", headers=admin_headers)
    assert del_res.status_code == 204
    assert client.delete(f"/api/categories/{created['id']}", headers=admin_headers).status_code == 404


def test_legacy_single_category_column_migration(tmp_path: Path) -> None:
    db_path = tmp_path / "legacy.db"
    conn = sqlite3.connect(db_path)
    conn.execute(
        """
        CREATE TABLE board_games (
            id INTEGER PRIMARY KEY,
            title VARCHAR(150) NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            min_players INTEGER NOT NULL,
            max_players INTEGER NOT NULL,
            play_time_minutes INTEGER NOT NULL,
            min_age INTEGER NOT NULL,
            category VARCHAR(60) NOT NULL,
            complexity VARCHAR(20) NOT NULL,
            cover_image VARCHAR(500),
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    conn.execute("CREATE INDEX ix_board_games_category ON board_games (category)")
    conn.execute(
        """
        INSERT INTO board_games (id, title, description, min_players, max_players, play_time_minutes, min_age, category, complexity)
        VALUES (1, 'Ticket to Ride', 'Trens', 2, 5, 45, 8, 'Categoria Customizada', 'medium')
        """
    )
    conn.commit()
    conn.close()

    settings = Settings(
        DATABASE_URL=f"sqlite:///{db_path}",
        UPLOAD_DIR=tmp_path / "uploads",
        STATIC_DIR=tmp_path / "static",
        JWT_SECRET_KEY="test-secret-key-at-least-32-bytes-long",
        ADMIN_USERNAME="admin",
        ADMIN_PASSWORD="AdminPassword123",
        COOKIE_SECURE=False,
        CORS_ORIGINS=[],
    )
    app = create_app(settings_override=settings)
    with TestClient(app) as client:
        login = client.post(
            "/api/auth/login",
            json={"username": "admin", "password": "AdminPassword123"},
        )
        headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
        games = client.get("/api/games", headers=headers).json()
        assert len(games) == 1
        assert games[0]["categories"] == ["Categoria Customizada"]
