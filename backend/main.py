from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import (
    accounts_router,
    assets_router,
    market_router,
    calendar_router,
    notifications_router,
    operations_router,
    user_router,
)

app = FastAPI(
    title="Financial API",
    docs_url="/docs",
    redoc_url=None
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(accounts_router)
app.include_router(assets_router)
app.include_router(market_router)
app.include_router(calendar_router)
app.include_router(notifications_router)
app.include_router(operations_router)
app.include_router(user_router)
