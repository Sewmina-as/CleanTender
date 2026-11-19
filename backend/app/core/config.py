from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # extra="ignore": other keys in .env (Blockfrost, Midnight, ...) never crash startup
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

    worker_interval_seconds: int = 30


settings = Settings()
