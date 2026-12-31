import httpx
import pytest
from fastapi.testclient import TestClient

from app import tryon, wardrobe
from app.main import app

c = TestClient(app)
H = {"X-User-Id": "11111111-1111-1111-1111-111111111111"}
OTHER = {"X-User-Id": "22222222-2222-2222-2222-222222222222"}
PNG = b"\x89PNG\r\n\x1a\nxxxx"
FILES = {"person": ("a.png", PNG), "garment": ("b.png", PNG)}


@pytest.fixture(autouse=True)
def reset_limit():
    tryon.hits.clear()


def fake_clothsy(monkeypatch, failures=0):
    left = [failures]

    def handler(req: httpx.Request):
        if left[0]:
            left[0] -= 1
            return httpx.Response(503, json={"code": "UNAVAILABLE"})
        if req.url.path.endswith("/images"):
            return httpx.Response(201, json={"id": "img_1"})
        if req.method == "POST":
            return httpx.Response(202, json={"id": "t1", "status": "pending"})
        return httpx.Response(200, json={"id": "t1", "status": "success", "resultUrl": "https://x/r.png"})

    async def no_wait(_):
        pass

    monkeypatch.setattr(tryon.asyncio, "sleep", no_wait)
    monkeypatch.setattr(tryon, "client", lambda: httpx.AsyncClient(transport=httpx.MockTransport(handler), base_url=tryon.BASE))


def test_outfits():
    assert len(c.get("/api/outfits").json()) > 0
    assert c.get("/api/outfits/o1").status_code == 200
    assert c.get("/api/outfits/nope").status_code == 404


def test_wardrobe(tmp_path, monkeypatch):
    monkeypatch.delenv("DATABASE_URL", raising=False)  # never touch Neon from tests
    monkeypatch.setattr(wardrobe, "DB", tmp_path / "t.db")
    r = c.post("/api/wardrobe", headers=H, data={"name": "Tee", "category": "tops"}, files={"image": ("a.png", PNG)})
    assert r.status_code == 201
    url = f"/api/wardrobe/{r.json()['id']}"
    assert len(c.get("/api/wardrobe", headers=H).json()) == 1
    assert c.get("/api/wardrobe", headers=OTHER).json() == []
    assert c.delete(url, headers=OTHER).status_code == 404
    assert c.delete(url, headers=H).status_code == 204


def test_bad_inputs():
    bad = {"person": ("a.txt", b"hello"), "garment": ("b.png", PNG)}
    assert c.post("/api/tryon", data={"consent": "true"}, files=bad).status_code == 415
    assert c.post("/api/tryon", data={"consent": "false"}, files=FILES).status_code == 400


@pytest.mark.parametrize("failures,expected", [(0, 200), (2, 200), (99, 503)])
def test_tryon(monkeypatch, failures, expected):
    fake_clothsy(monkeypatch, failures)
    assert c.post("/api/tryon", data={"consent": "true"}, files=FILES).status_code == expected
