# Import every model here so Alembic sees it.
from app.models.bid_index import BidIndex  # noqa: F401
from app.models.chain_event import ChainEvent  # noqa: F401
from app.models.document import Document  # noqa: F401
from app.models.midnight_job import MidnightJob  # noqa: F401
from app.models.milestone import Milestone  # noqa: F401
from app.models.relay_job import RelayJob  # noqa: F401
from app.models.tender import Tender  # noqa: F401
from app.models.user import User  # noqa: F401
