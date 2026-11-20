from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # extra="ignore": other keys in .env never crash startup
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str
    cors_origins: str = "http://localhost:3000"

    # Relayer: the two commands the worker runs (see .env)
    relayer_read_command: str = ""
    relayer_relay_command: str = ""
    relayer_workdir: str = ""
    relayer_read_output_file: str = "winner.json"
    relayer_command_timeout_seconds: int = 240
    relayer_max_read_attempts: int = 5

    # Cardano (read only): used to notice milestone payments
    blockfrost_project_id: str = ""
    blockfrost_base_url: str = "https://cardano-preprod.blockfrost.io/api/v0"

    worker_interval_seconds: int = 30


settings = Settings()
