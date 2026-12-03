"""Internal password derivation service for the shop Worker."""

import base64
import hashlib
import hmac
import json
import os
from threading import BoundedSemaphore

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from starlette.concurrency import run_in_threadpool


app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
_ALLOWED_ITERATIONS = {210_000, 600_000}
_MAX_BODY_BYTES = 2_048
_slots = BoundedSemaphore(2)


def _derive(password: bytes, salt: bytes, iterations: int) -> str:
    if not _slots.acquire(blocking=False):
        raise HTTPException(status_code=503, detail="Derivation capacity busy")
    try:
        digest = hashlib.pbkdf2_hmac("sha256", password, salt, iterations, dklen=32)
        return base64.b64encode(digest).decode("ascii")
    finally:
        _slots.release()


@app.post("/v1/derive")
async def derive(request: Request) -> JSONResponse:
    token = os.environ.get("SHOP_PASSWORD_SERVICE_TOKEN", "")
    if len(token) < 32:
        raise HTTPException(status_code=503, detail="Service unavailable")
    authorization = request.headers.get("authorization", "").encode("latin-1")
    if not hmac.compare_digest(authorization, f"Bearer {token}".encode("utf-8")):
        raise HTTPException(status_code=401, detail="Unauthorized")

    body = bytearray()
    async for chunk in request.stream():
        if len(body) + len(chunk) > _MAX_BODY_BYTES:
            raise HTTPException(status_code=413, detail="Request too large")
        body.extend(chunk)

    try:
        payload = json.loads(body)
        password = base64.b64decode(payload["password"], validate=True)
        salt = base64.b64decode(payload["salt"], validate=True)
        iterations = payload["iterations"]
        if not 1 <= len(password) <= 512 or len(salt) != 16:
            raise ValueError
        if type(iterations) is not int or iterations not in _ALLOWED_ITERATIONS:
            raise ValueError
    except (KeyError, TypeError, ValueError):
        raise HTTPException(status_code=400, detail="Invalid derivation request") from None

    digest = await run_in_threadpool(_derive, password, salt, iterations)
    return JSONResponse({"hash": digest}, headers={"Cache-Control": "no-store"})
