import re
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

UserRole = Literal["admin", "user"]
ComplexityLevel = Literal["light", "medium", "heavy"]

USERNAME_PATTERN = re.compile(r"^[a-zA-Z0-9_.-]{3,50}$")


def normalize_username(value: str) -> str:
    """Validate and normalize usernames to stripped lowercase."""
    cleaned = value.strip().lower()
    if not USERNAME_PATTERN.match(cleaned):
        raise ValueError("Usuário deve ter 3-50 caracteres (letras, números, _, . ou -).")
    return cleaned


def normalize_category_name(value: str) -> str:
    """Normalize category name whitespace and validate length."""
    cleaned = " ".join(value.strip().split())
    if len(cleaned) < 2 or len(cleaned) > 60:
        raise ValueError("Cada categoria deve ter entre 2 e 60 caracteres.")
    return cleaned


def validate_cover_image(value: str | None) -> str | None:
    """Allow only safe HTTP(S) URLs or internal /uploads/ paths."""
    if value is None:
        return None
    cleaned = value.strip()
    if not cleaned:
        return None
    if cleaned.startswith(("http://", "https://", "/uploads/")):
        return cleaned
    raise ValueError("A imagem de capa deve ser uma URL http(s):// válida ou um upload local.")


class LoginRequest(BaseModel):
    """Credentials payload for authentication."""

    username: str = Field(..., min_length=1, max_length=50)
    password: str = Field(..., min_length=1, max_length=128)

    @field_validator("username")
    @classmethod
    def _clean_username(cls, value: str) -> str:
        return value.strip().lower()


class UserRead(BaseModel):
    """Public user representation (never exposes password hash)."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    role: UserRole
    created_at: datetime


class UserCreate(BaseModel):
    """Admin payload to create a new user account."""

    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6, max_length=128)
    role: UserRole = "user"

    @field_validator("username")
    @classmethod
    def _validate_username(cls, value: str) -> str:
        return normalize_username(value)


class TokenResponse(BaseModel):
    """Response returned on successful login or token refresh."""

    access_token: str
    token_type: str = "bearer"
    user: UserRead


class BoardGameBase(BaseModel):
    """Shared validated fields for board game creation and updates."""

    title: str = Field(..., min_length=1, max_length=150)
    description: str = Field(default="", max_length=2000)
    min_players: int = Field(..., ge=1, le=99)
    max_players: int = Field(..., ge=1, le=99)
    play_time_minutes: int = Field(..., ge=1, le=1440)
    min_age: int = Field(..., ge=1, le=99)
    categories: list[str] = Field(..., min_length=1, max_length=20)
    complexity: ComplexityLevel
    cover_image: str | None = Field(default=None, max_length=500)

    @field_validator("title")
    @classmethod
    def _strip_required_title(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Campo obrigatório não pode ficar em branco.")
        return cleaned

    @field_validator("categories", mode="before")
    @classmethod
    def _normalize_categories(cls, value: object) -> list[str]:
        if not isinstance(value, list):
            raise ValueError("Categorias devem ser uma lista.")

        seen_lower: set[str] = set()
        result: list[str] = []
        for item in value:
            raw_name = item.name if hasattr(item, "name") else str(item)
            cleaned = normalize_category_name(raw_name)
            key = cleaned.lower()
            if key not in seen_lower:
                seen_lower.add(key)
                result.append(cleaned)

        if not result:
            raise ValueError("Selecione pelo menos uma categoria.")
        return result

    @field_validator("description")
    @classmethod
    def _strip_description(cls, value: str) -> str:
        return value.strip()

    @field_validator("cover_image")
    @classmethod
    def _validate_cover(cls, value: str | None) -> str | None:
        return validate_cover_image(value)

    @model_validator(mode="after")
    def _check_player_range(self) -> "BoardGameBase":
        if self.max_players < self.min_players:
            raise ValueError("Máximo de jogadores deve ser maior ou igual ao mínimo.")
        return self


class BoardGameCreate(BoardGameBase):
    """Payload to create a board game."""


class BoardGameUpdate(BoardGameBase):
    """Payload to update an existing board game."""


class BoardGameRead(BoardGameBase):
    """Serialized board game returned by API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class CoverUploadResponse(BaseModel):
    """Response returned after uploading a cover image."""

    cover_url: str


class CategoryCreate(BaseModel):
    """Admin payload to create a board game category."""

    name: str = Field(..., min_length=2, max_length=60)

    @field_validator("name")
    @classmethod
    def _clean_name(cls, value: str) -> str:
        return normalize_category_name(value)


class CategoryRead(BaseModel):
    """Serialized board game category."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    created_at: datetime
