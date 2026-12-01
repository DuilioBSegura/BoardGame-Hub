from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.config import Settings
from app.dependencies import get_app_settings, get_db_session
from app.models import BoardGame, Category, User
from app.schemas import (
    BoardGameCreate,
    BoardGameRead,
    BoardGameUpdate,
    ComplexityLevel,
    CoverUploadResponse,
)
from app.security import get_current_user, require_admin
from app.storage import delete_local_cover_if_unused, save_cover_upload

router = APIRouter(prefix="/api/games", tags=["games"])


def _get_game_or_404(game_id: int, db: Session) -> BoardGame:
    game = db.get(BoardGame, game_id)
    if not game:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Jogo não encontrado.")
    return game


def _resolve_categories(names: list[str], db: Session) -> list[Category]:
    lowered = [name.lower() for name in names]
    existing = {
        cat.name.lower(): cat
        for cat in db.execute(
            select(Category).where(func.lower(Category.name).in_(lowered))
        )
        .scalars()
        .all()
    }

    resolved: list[Category] = []
    for name in names:
        key = name.lower()
        cat = existing.get(key)
        if cat is None:
            cat = Category(name=name)
            db.add(cat)
            db.flush()
            existing[key] = cat
        resolved.append(cat)
    return resolved


@router.get("/categories", response_model=list[str])
def list_categories(
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db_session),
) -> list[str]:
    """Return all available board game category names sorted alphabetically."""
    stmt = select(Category.name).order_by(Category.name.asc())
    return list(db.execute(stmt).scalars().all())


@router.get("", response_model=list[BoardGameRead])
def list_games(
    search: str | None = Query(default=None, max_length=100),
    players: int | None = Query(default=None, ge=1, le=99),
    max_time: int | None = Query(default=None, ge=1, le=1440),
    complexity: ComplexityLevel | None = Query(default=None),
    category: str | None = Query(default=None, max_length=60),
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db_session),
) -> list[BoardGame]:
    """List board games with optional catalog filters."""
    stmt = select(BoardGame)

    if search and search.strip():
        stmt = stmt.where(BoardGame.title.ilike(f"%{search.strip()}%"))
    if players is not None:
        stmt = stmt.where(BoardGame.min_players <= players, BoardGame.max_players >= players)
    if max_time is not None:
        stmt = stmt.where(BoardGame.play_time_minutes <= max_time)
    if complexity is not None:
        stmt = stmt.where(BoardGame.complexity == complexity)
    if category and category.strip():
        stmt = stmt.where(
            BoardGame.categories.any(func.lower(Category.name) == category.strip().lower())
        )

    stmt = stmt.order_by(BoardGame.title.asc())
    return list(db.execute(stmt).scalars().all())


@router.get("/{game_id}", response_model=BoardGameRead)
def get_game(
    game_id: int,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db_session),
) -> BoardGame:
    """Fetch a single board game by ID."""
    return _get_game_or_404(game_id, db)


@router.post("/upload-cover", response_model=CoverUploadResponse)
async def upload_cover(
    file: UploadFile = File(...),
    _: User = Depends(require_admin),
    settings: Settings = Depends(get_app_settings),
) -> CoverUploadResponse:
    """Upload a board game cover image (admin only)."""
    cover_url = await save_cover_upload(file, settings.UPLOAD_DIR, settings.MAX_UPLOAD_SIZE_MB)
    return CoverUploadResponse(cover_url=cover_url)


@router.post("", response_model=BoardGameRead, status_code=status.HTTP_201_CREATED)
def create_game(
    payload: BoardGameCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db_session),
) -> BoardGame:
    """Create a new board game with one or more categories (admin only)."""
    data = payload.model_dump(exclude={"categories"})
    game = BoardGame(**data)
    game.categories = _resolve_categories(payload.categories, db)
    db.add(game)
    db.commit()
    db.refresh(game)
    return game


@router.put("/{game_id}", response_model=BoardGameRead)
def update_game(
    game_id: int,
    payload: BoardGameUpdate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db_session),
    settings: Settings = Depends(get_app_settings),
) -> BoardGame:
    """Update an existing board game and its categories (admin only)."""
    game = _get_game_or_404(game_id, db)
    previous_cover = game.cover_image

    for field, value in payload.model_dump(exclude={"categories"}).items():
        setattr(game, field, value)
    game.categories = _resolve_categories(payload.categories, db)

    db.commit()
    db.refresh(game)

    if previous_cover and previous_cover != game.cover_image:
        delete_local_cover_if_unused(previous_cover, settings.UPLOAD_DIR, db, exclude_game_id=game.id)

    return game


@router.delete("/{game_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_game(
    game_id: int,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db_session),
    settings: Settings = Depends(get_app_settings),
) -> None:
    """Delete a board game and clean up any orphaned local cover file (admin only)."""
    game = _get_game_or_404(game_id, db)
    cover_to_cleanup = game.cover_image

    db.delete(game)
    db.commit()

    delete_local_cover_if_unused(cover_to_cleanup, settings.UPLOAD_DIR, db)
