import pytest
from rest_framework.test import APIClient
from django.contrib.auth.models import User

endpoint = ["/api/trucks/", "/api/drivers/", "/api/trips/"]

@pytest.mark.parametrize("endpoint", endpoint)
def test_admin_client_permission(admin_client, endpoint):
    res = admin_client.get(endpoint)
    assert res.status_code == 200

@pytest.mark.parametrize("endpoint", endpoint)
def test_dispatcher_client_permission(dispatcher_client,endpoint):
    res = dispatcher_client.get(endpoint)
    assert res.status_code == 200

@pytest.mark.parametrize("endpoint", endpoint)
def test_regular_client_permission(regular_client,endpoint):
    res = regular_client.get(endpoint)
    assert res.status_code == 403

@pytest.mark.parametrize("endpoint", endpoint)
def test_anon_client_permission(anon_client,endpoint):
    res = anon_client.get(endpoint)
    assert res.status_code == 401

def test_real_login(db):
    User.objects.create_user(username="testing", password="test")
    client = APIClient()
    res = client.post("/api/token/", {"username": "testing", "password": "test"}, format="json")
    assert res.status_code == 200
    assert "access" in res.data
    assert "refresh" in res.data
    #refresh token check -- replace old access token with new
    res2 = client.post("/api/token/refresh/", {"refresh": res.data["refresh"]}, format="json")
    assert res2.status_code == 200
    assert "access" in res2.data

    #check user data
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {res2.data['access']}")
    res2 = client.get("/api/me/")
    assert res2.status_code == 200
    assert res2.data["username"] == "testing"
    assert res2.data["role"] == None

def test_logout(db):
    User.objects.create_user(username="testing", password="test")
    client = APIClient()

    #login get refresh and access
    res = client.post("/api/token/", {"username": "testing", "password": "test"}, format="json")
    assert res.status_code == 200
    refresh = res.data["refresh"]  # get token
    access = res.data["access"]

    #test login by doing api/me with access given
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
    res2 = client.get("/api/me/")
    assert res2.status_code == 200

    #test logout by sending refresh token to logout view
    res3 = client.post("/api/logout/", {"refresh": refresh}, format="json")
    assert res3.status_code == 204

    #test that the refresh token is blacked out
    res4 = client.post("/api/token/refresh/", {"refresh": refresh}, format="json")
    assert res4.status_code == 401 #unauthorized

@pytest.mark.django_db
def test_logout_empty_body(admin_client):
    res = admin_client.post("/api/logout/", {}, format="json")
    assert res.status_code == 400
    assert res.data["error"]["message"] == "Refresh token required."  # empty body

def test_logout_invalid_token(admin_client):
    res = admin_client.post("/api/logout/", {"refresh": "fake_token"}, format="json")
    assert res.status_code == 400
    assert res.data["error"]["message"] == "Invalid or expired token."  # fake token

def test_logout_fake_token_without_login(db):
    client = APIClient()
    res = client.post("/api/logout/", {"refresh": "fake_token"}, format="json")
    assert res.status_code == 400
    assert res.data["error"]["message"] == "Invalid or expired token."

def test_logout_works_without_access_token(db):
    User.objects.create_user(username="testing", password="test")
    client = APIClient()
    login = client.post("/api/token/", {"username": "testing", "password": "test"}, format="json")
    refresh = login.data["refresh"]

    # No Authorization header: this is what an expired access token looks like
    res = client.post("/api/logout/", {"refresh": refresh}, format="json")
    assert res.status_code == 204

    # The refresh token is dead afterwards
    again = client.post("/api/token/refresh/", {"refresh": refresh}, format="json")
    assert again.status_code == 401

def test_logout_ignores_a_bad_access_token(db):
    User.objects.create_user(username="testing", password="test")
    client = APIClient()
    login = client.post("/api/token/", {"username": "testing", "password": "test"}, format="json")
    refresh = login.data["refresh"]

    # A stale or garbage access token must not block logout
    client.credentials(HTTP_AUTHORIZATION="Bearer not-a-real-token")
    res = client.post("/api/logout/", {"refresh": refresh}, format="json")
    assert res.status_code == 204

def test_me_superuser_is_admin(db):
    user = User.objects.create_superuser(username="root", password="pw")
    client = APIClient()
    client.force_authenticate(user=user)

    res = client.get("/api/me/")

    assert res.status_code == 200
    assert res.data["role"] == "admin"
    assert res.data["is_superuser"] is True

def test_refresh_rotates_and_old_token_is_rejected(db):
    User.objects.create_user(username="testing", password="test")
    client = APIClient()

    login = client.post("/api/token/", {"username": "testing", "password": "test"}, format="json")
    old_refresh = login.data["refresh"]

    # First refresh works and hands back a NEW refresh token
    first = client.post("/api/token/refresh/", {"refresh": old_refresh}, format="json")
    assert first.status_code == 200
    new_refresh = first.data["refresh"]
    assert new_refresh != old_refresh

    # The old one is now blacklisted
    reused = client.post("/api/token/refresh/", {"refresh": old_refresh}, format="json")
    assert reused.status_code == 401

    # The new one still works
    second = client.post("/api/token/refresh/", {"refresh": new_refresh}, format="json")
    assert second.status_code == 200

def test_login_wrong_password_is_401(db):
    User.objects.create_user(username="testing", password="test")
    res = APIClient().post(
        "/api/token/", {"username": "testing", "password": "nope"}, format="json"
    )
    assert res.status_code == 401

def test_login_is_throttled(db):
    client = APIClient()
    for _ in range(5):
        res = client.post("/api/token/", {"username": "x", "password": "y"}, format="json")
        assert res.status_code == 401
    res = client.post("/api/token/", {"username": "x", "password": "y"}, format="json")
    assert res.status_code == 429


def test_me_returns_group_role(dispatcher_client):
    res = dispatcher_client.get("/api/me/")
    assert res.status_code == 200
    assert res.data["role"] == "dispatcher"

def test_me_requires_login(anon_client):
    res = anon_client.get("/api/me/")
    assert res.status_code == 401