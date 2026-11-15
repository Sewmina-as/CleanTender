"""Access control.

Phase 1: a shared API key on /admin/* (X-API-Key header).
Phase 2 (not built): wallet login (CIP-30 signed message -> JWT) with roles buyer, vendor,
auditor. Routers depend only on `require_admin` / `require_roles`, and both return a
`Principal`. When wallet auth arrives, `get_principal` starts reading the JWT and the
routers do not change.
"""

import hmac
from dataclasses import dataclass
from typing import Literal

from fastapi import Depends, Header

from app.core.config import settings
from app.core.errors import AppError

Role = Literal["admin", "buyer", "vendor", "auditor", "anonymous"]


@dataclass(frozen=True)
class Principal:
    role: Role
    subject: str | None = None  # Phase 2: wallet key hash


def get_principal(x_api_key: str | None = Header(default=None)) -> Principal:
    """Phase 1: the API key maps to the admin role, everything else is anonymous."""
    expected = settings.admin_api_key.get_secret_value()
    if x_api_key and expected and hmac.compare_digest(x_api_key.encode(), expected.encode()):
        return Principal(role="admin")
    return Principal(role="anonymous")


def require_roles(*roles: Role):  # noqa: ANN201
    def dependency(principal: Principal = Depends(get_principal)) -> Principal:
        if principal.role == "anonymous":
            raise AppError(401, "unauthorized", "Missing or invalid API key")
        if principal.role not in roles:
            raise AppError(403, "forbidden", "Not allowed")
        return principal

    return dependency


require_admin = require_roles("admin")
