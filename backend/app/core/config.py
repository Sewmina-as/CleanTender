from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str
    cors_origins: str = "http://localhost:3000"

    # Admin API key (plain string, compared with hmac.compare_digest)
    admin_api_key: str = ""

    # Relayer commands (see .env for the actual values)
    relayer_read_command: str = ""
    relayer_relay_command: str = ""
    relayer_workdir: str = ""
    relayer_read_output_file: str = "winner.json"
    relayer_command_timeout_seconds: int = 240
    relayer_max_attempts: int = 5

    # Cardano read-only (Blockfrost)
    blockfrost_project_id: str = ""
    blockfrost_base_url: str = "https://cardano-preprod.blockfrost.io/api/v0"

    worker_interval_seconds: int = 30

    @property
    def cors_origin_list(self) -> list[str]:
        """Split the comma-separated CORS_ORIGINS string into a list."""
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
