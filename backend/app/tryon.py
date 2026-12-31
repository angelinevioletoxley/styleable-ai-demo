import asyncio
import os
import time
import uuid
from collections import defaultdict, deque

import httpx
from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile

from .common import read_image

BASE = "https://api.clothsyai.fabricvton.com/api/v1"
router = APIRouter(prefix="/api/tryon", tags=["try-on"])
hits: dict[str, deque] = defaultdict(deque)


def check_limit(ip: str):
    """Each try-on costs a credit: max 5 per minute per IP."""
    q, now = hits[ip], time.monotonic()
    while q and now - q[0] > 60:
        q.popleft()
    if len(q) >= 5:
        raise HTTPException(429, "Too many requests. Try again in a minute.")
    q.append(now)


def client() -> httpx.AsyncClient:
    key = os.getenv("CLOTHSY_API_KEY")
    if not key:
        raise HTTPException(503, "Try-on is not configured (API key missing).")
    return httpx.AsyncClient(base_url=BASE, headers={"Authorization": f"Bearer {key}"}, timeout=60)


async def call(c: httpx.AsyncClient, method: str, url: str, **kwargs) -> dict:
    for attempt in range(3):
        try:
            r = await c.request(method, url, **kwargs)
        except httpx.HTTPError:
            raise HTTPException(502, "Could not reach the try-on service.")
        if r.status_code != 503 or attempt == 2:
            break
        await asyncio.sleep(2 * (attempt + 1))
    if r.is_success:
        return r.json()
    print("Clothsy error:", r.status_code, r.text[:500])
    if r.status_code == 429:
        raise HTTPException(429, "The try-on service is busy. Try again later.")
    if r.status_code in (400, 422):
        raise HTTPException(422, "The image was rejected. Try a different photo.")
    if r.status_code == 503:
        raise HTTPException(503, "Try-on is temporarily unavailable. Try again shortly.")
    raise HTTPException(502, "Try-on service error. Check the server terminal.")


@router.post("")
async def create(
    request: Request,
    person: UploadFile = File(...),
    garment: UploadFile = File(...),
    consent: bool = Form(...),
):
    if not consent:
        raise HTTPException(400, "Consent is required.")
    images = [await read_image(person), await read_image(garment)]
    if any(mime == "image/webp" for _, _, mime in images):
        raise HTTPException(415, "Try-on supports only JPEG or PNG images.")
    check_limit(request.client.host if request.client else "unknown")

    async with client() as c:
        ids = []
        for data, ext, mime in images:
            res = await call(c, "POST", "/images", files={"file": (f"image.{ext}", data, mime)})
            ids.append(res["id"])
        job = await call(
            c, "POST", "/tryons",
            json={"personImageId": ids[0], "garmentImageId": ids[1], "consent": True},
            headers={"Idempotency-Key": str(uuid.uuid4())},
        )
        job_id = job["id"]
        for _ in range(60):
            if job["status"] != "pending":
                break
            await asyncio.sleep(3)
            job = await call(c, "GET", f"/tryons/{job_id}")

    if job["status"] == "success":
        return {"status": "success", "resultUrl": job["resultUrl"]}
    if job["status"] == "pending":
        raise HTTPException(504, "Try-on is taking too long.")
    raise HTTPException(422, job.get("message") or "Try-on failed.")