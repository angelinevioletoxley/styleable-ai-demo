from fastapi import HTTPException, UploadFile

MAX_BYTES = 2 * 1024 * 1024


async def read_image(file: UploadFile) -> tuple[bytes, str, str]:
    """Validate the actual file bytes. Returns (data, ext, mime)."""
    data = await file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Image must be smaller than 2 MB.")
    if data.startswith(b"\xff\xd8\xff"):
        return data, "jpg", "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return data, "png", "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return data, "webp", "image/webp"
    raise HTTPException(415, "Only JPEG, PNG, or WEBP images are allowed.")
