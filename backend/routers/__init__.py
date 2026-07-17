from .accounts import router as accounts_router
from .assets import router as assets_router
from .market import router as market_router
from .calendar import router as calendar_router
from .notifications import router as notifications_router
from .operations import router as operations_router
from .user import router as user_router

__all__ = [
    "accounts_router",
    "assets_router",
    "market_router",
    "calendar_router",
    "notifications_router",
    "operations_router",
    "user_router",
]
