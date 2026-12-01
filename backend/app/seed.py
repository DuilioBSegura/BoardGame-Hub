from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from app.config import Settings
from app.models import Category, User, game_categories
from app.schemas import normalize_category_name, normalize_username
from app.security import hash_password

DEFAULT_CATEGORIES = [
    "Abstrato",
    "Alocação de Trabalhadores",
    "Ameritrash",
    "Aventura",
    "Cartas",
    "Controle de Área",
    "Cooperativo",
    "Deckbuilding",
    "Dedução",
    "Econômico",
    "Estratégia",
    "Eurogame",
    "Família",
    "Party",
]


def seed_initial_admin(db: Session, settings: Settings) -> None:
    """Create the initial admin account from environment settings if no admin exists yet."""
    existing_admin = db.execute(select(User.id).where(User.role == "admin")).first()
    if existing_admin is not None:
        return

    username = normalize_username(settings.ADMIN_USERNAME)
    existing_user = db.execute(select(User).where(User.username == username)).scalar_one_or_none()
    if existing_user is not None:
        existing_user.role = "admin"
        db.commit()
        return

    admin = User(
        username=username,
        password_hash=hash_password(settings.ADMIN_PASSWORD),
        role="admin",
    )
    db.add(admin)
    db.commit()


def seed_initial_categories(db: Session) -> None:
    """Populate default board game categories when the categories table is empty."""
    if db.execute(select(Category.id)).first() is not None:
        return

    db.add_all([Category(name=name) for name in DEFAULT_CATEGORIES])
    db.commit()


def migrate_legacy_game_categories(db: Session) -> None:
    """Migrate legacy single board_games.category column into the game_categories M2M table."""
    columns = {row[1] for row in db.execute(text("PRAGMA table_info(board_games)")).fetchall()}
    if "category" not in columns:
        return

    legacy_rows = db.execute(text("SELECT id, category FROM board_games")).fetchall()
    existing_cats = {
        cat.name.lower(): cat for cat in db.execute(select(Category)).scalars().all()
    }

    for game_id, raw_category in legacy_rows:
        if not raw_category or not str(raw_category).strip():
            continue
        cleaned = normalize_category_name(str(raw_category))
        cat = existing_cats.get(cleaned.lower())
        if cat is None:
            cat = db.execute(
                select(Category).where(func.lower(Category.name) == cleaned.lower())
            ).scalar_one_or_none()
            if cat is None:
                cat = Category(name=cleaned)
                db.add(cat)
                db.flush()
            existing_cats[cleaned.lower()] = cat

        already_linked = db.execute(
            select(game_categories.c.game_id).where(
                game_categories.c.game_id == game_id,
                game_categories.c.category_id == cat.id,
            )
        ).first()
        if already_linked is None:
            db.execute(
                game_categories.insert().values(game_id=game_id, category_id=cat.id)
            )

    db.commit()
    db.execute(text("DROP INDEX IF EXISTS ix_board_games_category"))
    db.execute(text("ALTER TABLE board_games DROP COLUMN category"))
    db.commit()
