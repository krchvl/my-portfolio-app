from fastapi import APIRouter
from typing import List
from schemas import FinancialAccount, DailyChanges, AssetGroup
from mock_data.db import mock_accounts, mock_daily_changes
from mock_data.utils import get_portfolio_assets_internal

router = APIRouter(prefix="/api", tags=["Accounts"])


@router.get("/accounts", response_model=List[FinancialAccount])
async def get_accounts():
    return mock_accounts


@router.get("/daily-changes", response_model=DailyChanges)
async def get_daily_changes():
    return mock_daily_changes


@router.get("/assets/distribution", response_model=List[AssetGroup])
async def get_asset_distribution():
    assets = get_portfolio_assets_internal()
    total_assets_value = sum(asset.totalValue for asset in assets)
    investment_acc = next((acc for acc in mock_accounts if acc.type == "investment"), None)
    cash = investment_acc.balance if investment_acc else 0.0
    total_portfolio_value = total_assets_value + cash

    categories = {"shares": 0.0, "etf": 0.0, "bonds": 0.0, "currency": 0.0}
    for asset in assets:
        if asset.category in categories:
            categories[asset.category] += asset.totalValue

    data = []
    for cat, val in categories.items():
        percent = round((val / total_portfolio_value) * 100, 2) if total_portfolio_value > 0 else 0.0
        data.append(AssetGroup(category=cat, value=round(val, 2), percent=percent))
    return data
