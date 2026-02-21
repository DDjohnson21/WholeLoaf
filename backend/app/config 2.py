"""
Configuration for the WholeLoaf RAG backend.

Loads settings from environment variables so we never hardcode API keys.
Uses pydantic-settings for validation and .env file support.
"""

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# Resolve .env path relative to backend/ (parent of app/)
_BACKEND_ROOT = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=_BACKEND_ROOT / ".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    # Required: Your Gemini API key from https://aistudio.google.com/api-keys
    gemini_api_key: str = ""

    # Optional: Gemini model (File Search works with gemini-2.5-flash, gemini-2.5-pro, etc.)
    gemini_model: str = "gemini-2.5-flash"

    # Path to the local docs folder (relative to backend/ or absolute)
    docs_dir: Path = Path(__file__).resolve().parent.parent / "docs"

    # Max files to load on startup (safety limit)
    max_docs_on_upload: int = 50


def get_settings() -> Settings:
    """Return settings from environment. GEMINI_API_KEY is validated at startup."""
    return Settings()
