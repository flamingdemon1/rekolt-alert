import base64
import hashlib

import pytest
from fastapi.testclient import TestClient

from backend.app.shop_password import app


TOKEN = "a-test-service-token-with-32-characters"
HEADERS = {"Authorization": f"Bearer {TOKEN}"}
PASSWORD = "mo-de-p�s".encode("utf-8")
SALT = bytes(range(16))


def _payload(iterations):
    return {
        "password": base64.b64encode(PASSWORD).decode("ascii"),
        "salt": base64.b64encode(SALT).decode("ascii"),
        "iterations": iterations,
    }


@pytest.mark.parametrize("iterations", [210_000, 600_000])
def test_derives_legacy_and_new_password_hashes(monkeypatch, iterations):
    monkeypatch.setenv("SHOP_PASSWORD_SERVICE_TOKEN", TOKEN)
    response = TestClient(app).post("/v1/derive", headers=HEADERS, json=_payload(iterations))

    assert response.status_code == 200
    assert response.headers["Cache-Control"] == "no-store"
    expected = hashlib.pbkdf2_hmac("sha256", PASSWORD, SALT, iterations, dklen=32)
    assert base64.b64decode(response.json()["hash"]) == expected


def test_rejects_unauthorised_and_invalid_requests_without_echoing_inputs(monkeypatch):
    client = TestClient(app)
    monkeypatch.delenv("SHOP_PASSWORD_SERVICE_TOKEN", raising=False)
    assert client.post("/v1/derive", headers=HEADERS).status_code == 503

    monkeypatch.setenv("SHOP_PASSWORD_SERVICE_TOKEN", TOKEN)
    assert client.post("/v1/derive", json=_payload(600_000)).status_code == 401
    bad = client.post("/v1/derive", headers=HEADERS, json=_payload(9_999_999))
    assert bad.status_code == 400
    assert bad.json() == {"detail": "Invalid derivation request"}
    assert client.post("/v1/derive", headers=HEADERS, content=b"a" * 2049).status_code == 413
