"""Read the simulated plot history from Oracle without exposing credentials."""

from datetime import datetime
from typing import Literal
from urllib.parse import urlsplit

import requests
from fastapi import APIRouter, HTTPException, Response
from pydantic import BaseModel, Field, TypeAdapter

from backend.app.config import settings

router = APIRouter(prefix="/soil", tags=["Soil Monitoring"])


class Reading(BaseModel):
    event_id: str
    ph: float = Field(ge=0, le=14)
    received_at: datetime | None = None


class SoilHistory(BaseModel):
    mode: Literal["oracle", "sample"]
    readings: list[Reading]


_readings = TypeAdapter(list[Reading])


@router.get("/readings")
def get_readings(response: Response) -> SoilHistory:
    response.headers["Cache-Control"] = "no-store"
    base = settings.SOIL_ORDS_BASE_URL.strip().rstrip("/")
    client_id = settings.SOIL_ORDS_CLIENT_ID.strip()
    secret = settings.SOIL_ORDS_CLIENT_SECRET
    if not (base or client_id or secret):
        return SoilHistory(
            mode="sample",
            readings=[
                Reading(event_id="sample-right", ph=12.24),
                Reading(event_id="sample-middle", ph=7.01),
                Reading(event_id="sample-left", ph=1.19),
            ],
        )

    url = urlsplit(base)
    if (
        url.scheme != "https" or not url.hostname or url.username or url.password
        or url.query or url.fragment or not client_id or not secret
    ):
        raise HTTPException(503, "Oracle reader configuration is incomplete.")

    try:
        token = requests.post(
            f"{base}/oauth/token",
            auth=(client_id, secret.get_secret_value()),
            data={"grant_type": "client_credentials"},
            timeout=(3, 5),
            allow_redirects=False,
        )
        token.raise_for_status()
        access_token = token.json()["access_token"]
        if not isinstance(access_token, str) or not access_token:
            raise ValueError("Invalid access token")
        history = requests.get(
            f"{base}/rekolt-soil/readings",
            headers={"Authorization": f"Bearer {access_token}"},
            timeout=(3, 5),
            allow_redirects=False,
        )
        history.raise_for_status()
        readings = _readings.validate_python(history.json()["items"])[:20]
    except (requests.RequestException, KeyError, TypeError, ValueError):
        raise HTTPException(502, "Oracle readings could not be loaded.") from None
    return SoilHistory(mode="oracle", readings=readings)
