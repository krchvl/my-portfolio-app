from pydantic import BaseModel
from typing import Literal

AccountType = Literal["investment", "regular"]

class FinancialAccount(BaseModel):
    id: str
    type: AccountType
    balance: float
    changeAmount: float
    changePercent: float

class DailyChanges(BaseModel):
    profitPercent: float
    profitCurrency: float
    income: float
    loss: float
    dividends: float