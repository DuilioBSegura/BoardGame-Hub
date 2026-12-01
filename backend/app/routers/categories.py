from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.dependencies import get_db_session
from app.models import Category, User, game_categories
from app.schemas import CategoryCreate, CategoryRead
from app.security import get_current_user, require_admin

router = APIRouter(prefix="/api/categories", tags=["categories"])


@router.get("", response_model=list[CategoryRead])
def list_categories(
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db_session),
) -> list[Category]:
    """List all registered board game categories ordered alphabetically."""
    stmt = select(Category).order_by(Category.name.asc())
    return list(db.execute(stmt).scalars().all())


@router.post("", response_model=CategoryRead, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoryCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db_session),
) -> Category:
    """Create a new board game category (admin only)."""
    existing = db.execute(
        select(Category.id).where(func.lower(Category.name) == payload.name.lower())
    ).first()
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Já existe uma categoria com este nome.",
        )

    category = Category(name=payload.name)
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: int,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db_session),
) -> None:
    """Delete a category from the managed list (admin only)."""
    category = db.get(Category, category_id)
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Categoria não encontrada.",
        )

    linked_count = db.execute(
        select(func.count())
        .select_from(game_categories)
        .where(game_categories.c.category_id == category_id)
    ).scalar_one()
    if linked_count > 0:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Não é possível remover: {linked_count} jogo(s) utilizam esta categoria.",
        )

    db.delete(category)
    db.commit()
