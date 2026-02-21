"""
Configuration for the WholeLoaf RAG backend.

Loads settings from environment variables. Supports AI_PROVIDER switching
(openai | gemini) same as root .env.local. Loads from both backend/.env
and project root .env.local.
"""

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# Resolve paths: backend/app -> backend -> project root
_BACKEND_ROOT = Path(__file__).resolve().parent.parent
_PROJECT_ROOT = _BACKEND_ROOT.parent


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        # Same file as Next.js when it exists, else backend/.env
        env_file=_PROJECT_ROOT / ".env.local"
        if (_PROJECT_ROOT / ".env.local").exists()
        else _BACKEND_ROOT / ".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    # AI_PROVIDER: openai | gemini (default: gemini)
    ai_provider: str = "gemini"

    # OpenAI (when AI_PROVIDER=openai)
    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"

    # Gemini (when AI_PROVIDER=gemini)
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"

    # Path to the local docs folder (relative to backend/ or absolute)
    docs_dir: Path = Path(__file__).resolve().parent.parent / "docs"

    # Max files to load on startup (safety limit)
    max_docs_on_upload: int = 50

    @property
    def provider(self) -> str:
        v = (self.ai_provider or "gemini").lower()
        return "openai" if v == "openai" else "gemini"

    def is_configured(self) -> tuple[bool, str | None]:
        """Return (ok, error_message)."""
        if self.provider == "openai":
            key, placeholder = self.openai_api_key, "your-openai-api-key-here"
            env_name = "OPENAI_API_KEY"
        else:
            key, placeholder = self.gemini_api_key, "your-gemini-api-key-here"
            env_name = "GEMINI_API_KEY"
        if not key or key == placeholder:
            return False, f"{env_name} is not configured. Add it to .env.local (AI_PROVIDER={self.provider})."
        return True, None


def get_settings() -> Settings:
    """Return settings from environment."""
    return Settings()
