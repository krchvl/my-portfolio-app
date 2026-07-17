from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from typing import List
from schemas import FinancialAccount, DailyChanges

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

mock_accounts = [
    FinancialAccount(
        id="acc-1",
        type="investment",
        balance=352780.25,
        changeAmount=11394.75,
        changePercent=3.34
    ),
    FinancialAccount(
        id="acc-2",
        type="regular",
        balance=245890.0,
        changeAmount=2840.0,
        changePercent=1.17
    )
]

mock_daily_changes = DailyChanges(
    profitPercent=0.86,
    profitCurrency=3025.0,
    income=2380.0,
    loss=-605.0,
    dividends=1250.0
)

@app.get("/api/accounts", response_model=List[FinancialAccount])
async def get_accounts():
    return mock_accounts

@app.get("/api/daily-changes", response_model=DailyChanges)
async def get_daily_changes():
    return mock_daily_changes