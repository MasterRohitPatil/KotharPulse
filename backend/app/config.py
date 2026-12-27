"""Typed configuration loader reading kotharpulse-app/.env safely."""
from pathlib import Path
import os
from dotenv import load_dotenv

APP_ROOT = Path(__file__).resolve().parents[2]  # .../kotharpulse-app
load_dotenv(APP_ROOT / ".env")


class Settings:
    app_env: str = os.getenv("APP_ENV", "development")
    backend_port: int = int(os.getenv("BACKEND_PORT", "8000"))
    sqlite_db_path: Path = Path(
        os.getenv("SQLITE_DB_PATH", str(APP_ROOT / "backend" / "kotharpulse.db"))
    )
    if not sqlite_db_path.is_absolute():
        sqlite_db_path = (APP_ROOT / sqlite_db_path).resolve()

    data_gov_api_key: str = os.getenv("DATA_GOV_API_KEY", "").strip()
    data_gov_resource_id: str = os.getenv(
        "DATA_GOV_AGMARKNET_RESOURCE_ID", "9ef84268-d588-465a-a308-a864a43d0070"
    ).strip()

    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "").strip()
    groq_api_key: str = os.getenv("GROQ_API_KEY", "").strip()
    llm_provider: str = os.getenv("LLM_PROVIDER", "auto").strip().lower()

    default_state: str = os.getenv("DEFAULT_REGION_STATE", "Maharashtra")
    ufsi_sandbox_mode: bool = os.getenv("UFSI_SANDBOX_MODE", "true").lower() == "true"


settings = Settings()
