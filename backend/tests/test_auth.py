from fastapi.testclient import TestClient


def test_login_sets_refresh_cookie_and_returns_access_token(client: TestClient) -> None:
    res = client.post("/api/auth/login", json={"username": "admin", "password": "AdminPassword123"})
    assert res.status_code == 200
    body = res.json()
    assert body["token_type"] == "bearer"
    assert body["user"]["username"] == "admin"
    assert body["user"]["role"] == "admin"
    assert "refresh_token" in res.cookies


def test_login_invalid_credentials_returns_401(client: TestClient) -> None:
    res = client.post("/api/auth/login", json={"username": "admin", "password": "wrong-password"})
    assert res.status_code == 401


def test_refresh_and_logout_flow(client: TestClient) -> None:
    login_res = client.post("/api/auth/login", json={"username": "admin", "password": "AdminPassword123"})
    assert login_res.status_code == 200

    refresh_res = client.post("/api/auth/refresh")
    assert refresh_res.status_code == 200
    new_token = refresh_res.json()["access_token"]

    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {new_token}"})
    assert me_res.status_code == 200
    assert me_res.json()["username"] == "admin"

    logout_res = client.post("/api/auth/logout")
    assert logout_res.status_code == 204

    refresh_after_logout = client.post("/api/auth/refresh")
    assert refresh_after_logout.status_code == 401


def test_deleted_user_cannot_refresh_session(client: TestClient, admin_headers: dict[str, str]) -> None:
    create_res = client.post(
        "/api/users",
        headers=admin_headers,
        json={"username": "tempuser", "password": "TempPassword123", "role": "user"},
    )
    assert create_res.status_code == 201
    user_id = create_res.json()["id"]

    # Log in as tempuser so client cookie jar holds tempuser's refresh_token
    login_res = client.post("/api/auth/login", json={"username": "tempuser", "password": "TempPassword123"})
    assert login_res.status_code == 200

    del_res = client.delete(f"/api/users/{user_id}", headers=admin_headers)
    assert del_res.status_code == 204

    refresh_res = client.post("/api/auth/refresh")
    assert refresh_res.status_code == 401
