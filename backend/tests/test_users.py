from fastapi.testclient import TestClient


def test_admin_can_list_create_and_delete_users(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    create_res = client.post(
        "/api/users",
        headers=admin_headers,
        json={"username": "Maria", "password": "StrongPassword1", "role": "user"},
    )
    assert create_res.status_code == 201
    created = create_res.json()
    assert created["username"] == "maria"
    assert created["role"] == "user"
    assert "password_hash" not in created

    # Duplicate username returns 409
    dup_res = client.post(
        "/api/users",
        headers=admin_headers,
        json={"username": "maria", "password": "StrongPassword1", "role": "user"},
    )
    assert dup_res.status_code == 409

    list_res = client.get("/api/users", headers=admin_headers)
    assert list_res.status_code == 200
    usernames = [u["username"] for u in list_res.json()]
    assert usernames == ["admin", "maria"]

    # Prevent self deletion
    admin_id = next(u["id"] for u in list_res.json() if u["username"] == "admin")
    self_del = client.delete(f"/api/users/{admin_id}", headers=admin_headers)
    assert self_del.status_code == 400

    # Delete other user
    del_res = client.delete(f"/api/users/{created['id']}", headers=admin_headers)
    assert del_res.status_code == 204


def test_regular_user_cannot_access_user_management(
    client: TestClient,
    regular_user_headers: dict[str, str],
) -> None:
    assert client.get("/api/users", headers=regular_user_headers).status_code == 403
    assert (
        client.post(
            "/api/users",
            headers=regular_user_headers,
            json={"username": "outro", "password": "StrongPassword1", "role": "user"},
        ).status_code
        == 403
    )
