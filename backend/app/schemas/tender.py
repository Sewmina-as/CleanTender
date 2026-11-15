from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator


class TenderCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str = ""
    category: str = "general"
    budget_lovelace: int = Field(gt=0)
    bidding_end: datetime
    reveal_end: datetime

    @model_validator(mode="after")
    def reveal_after_bidding(self):
        if self.reveal_end <= self.bidding_end:
            raise ValueError("reveal_end must be after bidding_end")
        return self


class TenderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    category: str
    budget_lovelace: int
    bidding_end: datetime
    reveal_end: datetime
    status: str
    escrow_tx: str | None
    midnight_contract: str | None
    winner_payout_key: str | None
    winning_bid: int | None
    created_at: datetime
