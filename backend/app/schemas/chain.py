from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class BidCreate(BaseModel):
    bidder_key: str
    commitment: str | None = None
    bid_amount: int | None = None


class BidOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tender_id: int
    bidder_key: str
    commitment: str
    revealed_amount: int | None
    placed_at: datetime
    revealed_at: datetime | None


class ChainEventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    chain: str
    tender_id: int | None
    event_type: str
    tx_hash: str | None
    payload: dict[str, Any]
    observed_at: datetime


class RelayJobOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tender_id: int
    status: str
    attempts: int
    last_error: str | None
    tx_hash: str | None
    next_attempt_at: datetime
    created_at: datetime
    updated_at: datetime


class SyncResult(BaseModel):
    tender_id: int
    status: str
    actions: list[str]
