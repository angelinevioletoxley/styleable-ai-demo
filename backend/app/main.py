
import json
import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from . import tryon, wardrobe

load_dotenv(wardrobe.ROOT / ".env")

app = FastAPI(title="StyleAble AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        os.getenv("CORS_ORIGIN", "http://localhost:5173")
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

STATIC = wardrobe.ROOT / "static"
STATIC.mkdir(exist_ok=True)

app.mount("/static", StaticFiles(directory=STATIC), name="static")
app.include_router(tryon.router)
app.include_router(wardrobe.router)


def load_outfits() -> list[dict]:
    return json.loads(
        (wardrobe.ROOT / "data" / "outfits.json").read_text(
            encoding="utf-8"
        )
    )


@app.get("/api/health")
def health():
    return {
        "ok": True,
        "tryonConfigured": bool(os.getenv("CLOTHSY_API_KEY")),
    }


@app.get("/api/outfits")
def outfits(category: str | None = None):
    return [
        item for item in load_outfits()
        if not category or item["category"] == category
    ]


@app.get("/api/outfits/{outfit_id}")
def outfit(outfit_id: str):
    aliases = {
        "o1": "outfit-001",
        "o2": "outfit-002",
        "o3": "outfit-003",
        "o4": "outfit-004",
    }

    requested_id = aliases.get(outfit_id, outfit_id)

    for item in load_outfits():
        if item["id"] == requested_id:
            return item

    raise HTTPException(status_code=404, detail="Outfit not found.")


@app.get("/api/privacy")
def privacy():
    return {
        "tryon": (
            "Your photo and the garment image are sent to Clothsy AI "
            "for try-on. This server does not save them."
        ),
        "wardrobe": (
            "Wardrobe images stay on this server until you delete the item."
        ),
        "clothsyPolicy": "https://clothsyai.fabricvton.com/privacy",
    }
