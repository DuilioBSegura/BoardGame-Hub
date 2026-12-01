import io
from pathlib import Path
from uuid import uuid4
from fastapi import HTTPException, UploadFile, status
from PIL import Image, UnidentifiedImageError
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import BoardGame

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
FORMAT_TO_EXT = {"JPEG": "jpg", "PNG": "png", "WEBP": "webp"}


async def save_cover_upload(file: UploadFile, upload_dir: Path, max_size_mb: int) -> str:
    """Validate and save an uploaded game cover image, returning its public /uploads URL."""
    original_name = file.filename or ""
    ext = Path(original_name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Formato inválido. Envie uma imagem JPG, PNG ou WEBP.",
        )

    max_bytes = max_size_mb * 1024 * 1024
    raw_bytes = await file.read(max_bytes + 1)
    if len(raw_bytes) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"A imagem excede o limite máximo de {max_size_mb} MB.",
        )

    try:
        with Image.open(io.BytesIO(raw_bytes)) as img:
            img_format = img.format
            img.verify()
    except (UnidentifiedImageError, OSError) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Arquivo enviado não é uma imagem válida.",
        ) from exc

    normalized_ext = FORMAT_TO_EXT.get(img_format or "")
    if not normalized_ext:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Formato de imagem não suportado. Use JPG, PNG ou WEBP.",
        )

    upload_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}.{normalized_ext}"
    destination = upload_dir / filename
    destination.write_bytes(raw_bytes)
    return f"/uploads/{filename}"


def delete_local_cover_if_unused(
    cover_path: str | None,
    upload_dir: Path,
    db: Session,
    exclude_game_id: int | None = None,
) -> None:
    """Remove an uploaded cover file from disk when no remaining game references it."""
    if not cover_path or not cover_path.startswith("/uploads/"):
        return

    stmt = select(BoardGame.id).where(BoardGame.cover_image == cover_path)
    if exclude_game_id is not None:
        stmt = stmt.where(BoardGame.id != exclude_game_id)
    if db.execute(stmt).first() is not None:
        return

    filename = Path(cover_path).name
    resolved_dir = upload_dir.resolve()
    target = (resolved_dir / filename).resolve()
    if target.parent == resolved_dir and target.is_file():
        target.unlink(missing_ok=True)
