from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator

HEX64 = r"^[0-9a-fA-F]{64}$"


class MilestoneIn(BaseModel):
    amount_lovelace: int = Field(gt=0)


class TenderCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str = ""
    category: str = "general"
    budget_lovelace: int = Field(gt=0)
    bidding_end: datetime
    reveal_end: datetime
    milestones: list[MilestoneIn] = Field(default_factory=list)

    @model_validator(mode="after")
    def check_rules(self):
        if self.reveal_end <= self.bidding_end:
            raise ValueError("reveal_end must be after bidding_end")
        if self.milestones and sum(m.amount_lovelace for m in self.milestones) != self.budget_lovelace:
            raise ValueError("the milestones must add up to the budget")
        return self


class PublishIn(BaseModel):
    escrow_tx: str = Field(pattern=HEX64)
    midnight_contract: str = Field(pattern=HEX64)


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
    awarded_tx: str | None = None
    created_at: datetime
