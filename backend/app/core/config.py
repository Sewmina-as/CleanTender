"""Settings read from the environment (and a local .env file in development)."""

from typing import Literal

from pydantic import SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: Literal["development", "production"] = "development"
    database_url: str
    cors_origins: str = "http://localhost:3000"
    admin_api_key: SecretStr = SecretStr("")

    blockfrost_project_id: SecretStr = SecretStr("")
    blockfrost_base_url: str = "https://cardano-preprod.blockfrost.io/api/v0"
    midnight_indexer_url: str = ""
    midnight_indexer_ws_url: str = ""

    # Commands are split with shlex and run WITHOUT a shell. Placeholders:
    #   read:  {contract} {out}        relay: {escrow_tx} {winner_file}
    relayer_read_command: str = ""
    relayer_relay_command: str = ""
    relayer_workdir: str = ""  # optional working directory for both commands
    relayer_read_output_file: str = ""  # optional file the reader writes (relative to workdir)
    relayer_command_timeout_seconds: int = 180
    relayer_max_attempts: int = 5
    relayer_backoff_seconds: int = 30
    relayer_batch_size: int = 10

    storage_dir: str = "./storage"
    max_upload_mb: int = 10
    worker_interval_seconds: int = 30

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"

    @model_validator(mode="after")
    def _production_safety(self) -> "Settings":
        if self.is_production:
            if "*" in self.cors_origin_list:
                raise ValueError("CORS_ORIGINS must not contain * in production")
            if len(self.admin_api_key.get_secret_value()) < 16:
                raise ValueError("ADMIN_API_KEY must be set (16+ characters) in production")
        return self


settings = Settings()  # type: ignore[call-arg]
