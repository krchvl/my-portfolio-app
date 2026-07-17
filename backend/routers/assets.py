from fastapi import APIRouter, HTTPException
from typing import List
from datetime import datetime
from schemas import (
    HistoricalPricePoint, PortfolioAssetsResponse, MarketAssetsResponse,
    AssetDetails, MarketAsset, TradeAssetArgs, ChartPeriod
)
from mock_data.db import mock_asset_details, mock_accounts, mock_operations
from mock_data.utils import get_portfolio_assets_internal, generate_sparkline, get_asset_data

router = APIRouter(prefix="/api/assets", tags=["Assets"])


@router.get("/portfolio/history", response_model=List[HistoricalPricePoint])
async def get_portfolio_history(period: ChartPeriod = "1М"):
    assets = get_portfolio_assets_internal()
    total_val = sum(asset.totalValue for asset in assets)
    return [
        HistoricalPricePoint(timestamp="Точка 1", value=round(total_val * 0.9, 2)),
        HistoricalPricePoint(timestamp="Точка 2", value=round(total_val * 0.95, 2)),
        HistoricalPricePoint(timestamp="Сейчас", value=round(total_val, 2))
    ]


@router.get("/portfolio", response_model=PortfolioAssetsResponse)
async def get_portfolio_assets(
        search: str = "",
        tab: str = "all",
        page: int = 1,
        limit: int = 10
):
    result = get_portfolio_assets_internal()
    if tab != "all":
        if tab == "favorite":
            result = [a for a in result if mock_asset_details[a.id]["isFavorite"]]
        else:
            result = [a for a in result if a.category == tab]

    if search.strip():
        query = search.lower().strip()
        result = [a for a in result if query in a.name.lower() or query in mock_asset_details[a.id]["ticker"].lower()]

    total_count = len(result)
    start = (page - 1) * limit
    end = start + limit
    return PortfolioAssetsResponse(data=result[start:end], totalCount=total_count)


@router.get("/market", response_model=MarketAssetsResponse)
async def get_market_assets(
        search: str = "",
        tab: str = "all",
        page: int = 1,
        limit: int = 10
):
    result = []
    for detail in mock_asset_details.values():
        result.append(MarketAsset(
            id=detail["id"],
            name=detail["name"],
            ticker=detail["ticker"],
            category=detail["category"],
            currentPrice=detail["currentPrice"],
            changePercent=detail["changePercent"],
            isFavorite=detail["isFavorite"],
            iconUrl=detail["iconUrl"],
            invertOnDark=detail.get("invertOnDark", False),
            sparklineData=generate_sparkline(detail["changePercent"])
        ))

    if tab != "all":
        if tab == "favorite":
            result = [a for a in result if a.isFavorite]
        else:
            result = [a for a in result if a.category == tab]

    if search.strip():
        query = search.lower().strip()
        result = [a for a in result if query in a.name.lower() or query in a.ticker.lower()]

    total_count = len(result)
    start = (page - 1) * limit
    end = start + limit
    return MarketAssetsResponse(data=result[start:end], totalCount=total_count)


@router.post("/trade", response_model=AssetDetails)
async def trade_asset(args: TradeAssetArgs):
    asset = mock_asset_details.get(args.assetId)
    if not asset:
        raise HTTPException(status_code=404, detail="Актив не найден")

    investment_acc = next((acc for acc in mock_accounts if acc.type == "investment"), None)
    if not investment_acc:
        raise HTTPException(status_code=404, detail="Инвестиционный счет не найден")

    cost = asset["currentPrice"] * args.quantity
    commission = round(cost * 0.001, 2)

    if args.type == "buy":
        total_deduction = cost + commission
        if investment_acc.balance < total_deduction:
            raise HTTPException(status_code=400, detail="Недостаточно средств")
        investment_acc.balance = round(investment_acc.balance - total_deduction, 2)

        cur_pos = asset["myPosition"] or {"amount": 0.0, "avgPrice": 0.0, "totalValue": 0.0}
        new_amount = cur_pos["amount"] + args.quantity
        new_avg = round(((cur_pos["amount"] * cur_pos["avgPrice"]) + cost) / new_amount, 2)
        new_val = round(new_amount * asset["currentPrice"], 2)

        asset["myPosition"] = {
            "amount": new_amount,
            "avgPrice": new_avg,
            "totalValue": new_val,
            "totalChangeAbsolute": round(new_val - (new_amount * new_avg), 2),
            "totalChangePercent": round(((asset["currentPrice"] - new_avg) / new_avg) * 100, 2)
        }
        total_amount = total_deduction
    else:
        cur_pos = asset["myPosition"]
        if not cur_pos or cur_pos["amount"] < args.quantity:
            raise HTTPException(status_code=400, detail="Недостаточно активов для продажи")

        total_income = cost - commission
        investment_acc.balance = round(investment_acc.balance + total_income, 2)

        new_amount = cur_pos["amount"] - args.quantity
        if new_amount > 0:
            new_val = round(new_amount * asset["currentPrice"], 2)
            asset["myPosition"] = {
                "amount": new_amount,
                "avgPrice": cur_pos["avgPrice"],
                "totalValue": new_val,
                "totalChangeAbsolute": round(new_val - (new_amount * cur_pos["avgPrice"]), 2),
                "totalChangePercent": round(((asset["currentPrice"] - cur_pos["avgPrice"]) / cur_pos["avgPrice"]) * 100,
                                            2)
            }
        else:
            asset["myPosition"] = None
        total_amount = total_income

    new_op = {
        "id": f"tx_{int(datetime.utcnow().timestamp() * 1000)}",
        "accountId": investment_acc.id,
        "type": args.type,
        "title": asset["name"],
        "quantity": args.quantity,
        "price": asset["currentPrice"],
        "totalAmount": round(total_amount, 2),
        "date": datetime.utcnow().isoformat() + "Z"
    }
    new_op.update(get_asset_data(asset["name"]))
    mock_operations.insert(0, new_op)

    return asset


@router.get("/{asset_id}", response_model=AssetDetails)
async def get_asset_details(asset_id: str):
    asset = mock_asset_details.get(asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Актив не найден")
    return asset


@router.get("/{asset_id}/history", response_model=List[HistoricalPricePoint])
async def get_asset_history(asset_id: str, period: ChartPeriod = "1М"):
    asset = mock_asset_details.get(asset_id)
    base_price = asset["currentPrice"] if asset else 300.0
    change_pct = asset["changePercent"] if asset else 0.0
    return generate_sparkline(change_pct, 10)


@router.post("/{asset_id}/favorite", response_model=AssetDetails)
async def toggle_favorite(asset_id: str):
    asset = mock_asset_details.get(asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Актив не найден")
    asset["isFavorite"] = not asset["isFavorite"]
    return asset
