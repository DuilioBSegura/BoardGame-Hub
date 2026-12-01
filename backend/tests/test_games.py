import io
from pathlib import Path
from PIL import Image
from fastapi.testclient import TestClient


def _make_png_bytes() -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (32, 32), color=(40, 120, 200)).save(buf, format="PNG")
    return buf.getvalue()


SAMPLE_GAME = {
    "title": "Catan",
    "description": "Jogo clássico de comércio e construção de estradas e vilas.",
    "min_players": 3,
    "max_players": 4,
    "play_time_minutes": 75,
    "min_age": 10,
    "categories": ["Estratégia", "Econômico", "Família"],
    "complexity": "medium",
    "cover_image": "https://example.com/catan.jpg",
}


def test_admin_crud_games_and_filters(
    client: TestClient,
    admin_headers: dict[str, str],
    regular_user_headers: dict[str, str],
) -> None:
    create_1 = client.post("/api/games", headers=admin_headers, json=SAMPLE_GAME)
    assert create_1.status_code == 201
    game_1_id = create_1.json()["id"]
    assert create_1.json()["categories"] == ["Econômico", "Estratégia", "Família"]

    create_2 = client.post(
        "/api/games",
        headers=admin_headers,
        json={
            "title": "Azul",
            "description": "Azulejos portugueses.",
            "min_players": 2,
            "max_players": 4,
            "play_time_minutes": 40,
            "min_age": 8,
            "categories": ["Abstrato", "Família"],
            "complexity": "light",
            "cover_image": None,
        },
    )
    assert create_2.status_code == 201

    # Regular user can list and filter
    all_games = client.get("/api/games", headers=regular_user_headers)
    assert all_games.status_code == 200
    assert [g["title"] for g in all_games.json()] == ["Azul", "Catan"]

    by_shared_category = client.get("/api/games?category=Família", headers=regular_user_headers)
    assert [g["title"] for g in by_shared_category.json()] == ["Azul", "Catan"]

    by_specific_category = client.get("/api/games?category=Econômico", headers=regular_user_headers)
    assert [g["title"] for g in by_specific_category.json()] == ["Catan"]

    by_players = client.get("/api/games?players=2", headers=regular_user_headers)
    assert [g["title"] for g in by_players.json()] == ["Azul"]

    by_time = client.get("/api/games?max_time=45", headers=regular_user_headers)
    assert [g["title"] for g in by_time.json()] == ["Azul"]

    by_search = client.get("/api/games?search=cat", headers=regular_user_headers)
    assert [g["title"] for g in by_search.json()] == ["Catan"]

    by_complexity = client.get("/api/games?complexity=medium", headers=regular_user_headers)
    assert [g["title"] for g in by_complexity.json()] == ["Catan"]

    categories = client.get("/api/games/categories", headers=regular_user_headers)
    assert categories.status_code == 200
    assert "Abstrato" in categories.json()
    assert "Estratégia" in categories.json()
    assert "Deckbuilding" in categories.json()

    # Update game with different categories
    updated_payload = {
        **SAMPLE_GAME,
        "max_players": 6,
        "title": "Catan Plus",
        "categories": ["Estratégia", "Eurogame"],
    }
    update_res = client.put(f"/api/games/{game_1_id}", headers=admin_headers, json=updated_payload)
    assert update_res.status_code == 200
    assert update_res.json()["max_players"] == 6
    assert update_res.json()["categories"] == ["Estratégia", "Eurogame"]

    # Delete game
    del_res = client.delete(f"/api/games/{game_1_id}", headers=admin_headers)
    assert del_res.status_code == 204
    assert client.get(f"/api/games/{game_1_id}", headers=admin_headers).status_code == 404


def test_regular_user_cannot_mutate_games_or_upload(
    client: TestClient,
    admin_headers: dict[str, str],
    regular_user_headers: dict[str, str],
) -> None:
    created = client.post("/api/games", headers=admin_headers, json=SAMPLE_GAME)
    game_id = created.json()["id"]

    assert client.post("/api/games", headers=regular_user_headers, json=SAMPLE_GAME).status_code == 403
    assert client.put(f"/api/games/{game_id}", headers=regular_user_headers, json=SAMPLE_GAME).status_code == 403
    assert client.delete(f"/api/games/{game_id}", headers=regular_user_headers).status_code == 403
    assert (
        client.post(
            "/api/games/upload-cover",
            headers=regular_user_headers,
            files={"file": ("cover.png", _make_png_bytes(), "image/png")},
        ).status_code
        == 403
    )


def test_cover_upload_serving_validation_and_cleanup(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    # Reject invalid file disguised as png
    bad_res = client.post(
        "/api/games/upload-cover",
        headers=admin_headers,
        files={"file": ("evil.png", b"not-a-real-image", "image/png")},
    )
    assert bad_res.status_code == 400

    # Reject oversized payload (> 5 MB)
    oversized_res = client.post(
        "/api/games/upload-cover",
        headers=admin_headers,
        files={"file": ("huge.png", b"\x89PNG" + b"0" * (5 * 1024 * 1024 + 10), "image/png")},
    )
    assert oversized_res.status_code == 413

    # Upload real PNG
    upload_res = client.post(
        "/api/games/upload-cover",
        headers=admin_headers,
        files={"file": ("cover.png", _make_png_bytes(), "image/png")},
    )
    assert upload_res.status_code == 200
    cover_url = upload_res.json()["cover_url"]
    assert cover_url.startswith("/uploads/")

    # Serve uploaded file
    file_res = client.get(cover_url)
    assert file_res.status_code == 200

    # Attach to game and then delete game -> uploaded file should be cleaned up
    game_res = client.post(
        "/api/games",
        headers=admin_headers,
        json={**SAMPLE_GAME, "cover_image": cover_url},
    )
    assert game_res.status_code == 201
    game_id = game_res.json()["id"]

    upload_dir: Path = client.app.state.settings.UPLOAD_DIR
    saved_file = upload_dir / Path(cover_url).name
    assert saved_file.is_file()

    assert client.delete(f"/api/games/{game_id}", headers=admin_headers).status_code == 204
    assert not saved_file.exists()


def test_game_validation_rejects_invalid_player_range_and_xss_url(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    bad_players = client.post(
        "/api/games",
        headers=admin_headers,
        json={**SAMPLE_GAME, "min_players": 5, "max_players": 2},
    )
    assert bad_players.status_code == 422

    bad_cover = client.post(
        "/api/games",
        headers=admin_headers,
        json={**SAMPLE_GAME, "cover_image": "javascript:alert(1)"},
    )
    assert bad_cover.status_code == 422

    empty_categories = client.post(
        "/api/games",
        headers=admin_headers,
        json={**SAMPLE_GAME, "categories": []},
    )
    assert empty_categories.status_code == 422
