from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class MilestoneOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    position: int
    amount_lovelace: int
    status: str
    release_tx: str | None = None
    released_at: datetime | None = None


class ReleasedIn(BaseModel):
    release_tx: str = Field(pattern=r"^[0-9a-fA-F]{64}$")
