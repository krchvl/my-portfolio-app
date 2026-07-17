import math
import random
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from schemas import (
    FinancialAccount, DailyChanges, AssetGroup, ChartPeriod,
    HistoricalPricePoint, PortfolioAsset, AssetDetails, MarketAsset,
    TradeAssetArgs, PortfolioAssetsResponse, MarketAssetsResponse,
    CalendarEvent, CalendarEventsResponse, CalendarEventType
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

mock_accounts = [
    FinancialAccount(id="acc-1", type="investment", balance=352780.25, changeAmount=11394.75, changePercent=3.34),
    FinancialAccount(id="acc-2", type="regular", balance=245890.0, changeAmount=2840.0, changePercent=1.17)
]

mock_daily_changes = DailyChanges(
    profitPercent=0.86,
    profitCurrency=3025.0,
    income=2380.0,
    loss=-605.0,
    dividends=1250.0
)

mock_asset_details = {
    "1": {
        "id": "1", "category": "shares", "name": "NVIDIA", "ticker": "NVDA", "iconUrl": "/logos/nvidia.png",
        "description": "NVIDIA — лидер в области графических процессоров и инфраструктуры ИИ.",
        "currentPrice": 160.5, "changeAbsolute": 4.2, "changePercent": 2.69, "isFavorite": True,
        "metrics": {"marketCap": "3.9 трлн $", "pe": 65.4, "dividendYield": 0.03, "eps": 2.45},
        "myPosition": None
    },
    "2": {
        "id": "2", "category": "shares", "name": "ВТБ", "ticker": "VTBR", "iconUrl": "/logos/vtb.png",
        "description": "Банк ВТБ — системообразующий российский банк.",
        "currentPrice": 102.45, "changeAbsolute": 6.85, "changePercent": 7.17, "isFavorite": False,
        "metrics": {"marketCap": "1.33 трлн ₽", "pe": 4.12, "dividendYield": 0.0, "eps": 24.85},
        "myPosition": {"amount": 20.0, "avgPrice": 95.6, "totalValue": 2049.0, "totalChangeAbsolute": 137.0,
                       "totalChangePercent": 7.17}
    },
    "3": {
        "id": "3", "category": "shares", "name": "Газпром", "ticker": "GAZP", "iconUrl": "/logos/gazprom.png",
        "description": "Газпром — крупнейшая энергетическая компания России.",
        "currentPrice": 145.3, "changeAbsolute": 3.8, "changePercent": 2.68, "isFavorite": False,
        "metrics": {"marketCap": "3.2 трлн ₽", "pe": 3.9, "dividendYield": 11.5, "eps": 37.2},
        "myPosition": None
    }
}

mock_calendar_events = [
    CalendarEvent(id="1", assetId="5", type="report", date="2026-07-10", time="10:00"),
    CalendarEvent(id="2", assetId="3", type="meeting", date="2026-07-14", time="12:30"),
    CalendarEvent(id="3", assetId="7", type="coupon", date="2026-07-17", time="09:00", amount=720.0),
    CalendarEvent(id="4", assetId="14", type="report", date="2026-07-22", time="18:00"),
    CalendarEvent(id="5", assetId="4", type="report", date="2026-08-05", time="10:00"),
    CalendarEvent(id="6", assetId="10", type="dividend", date="2026-06-25", time="11:00", amount=450.0),
    CalendarEvent(id="7", assetId="10", type="meeting", date="2026-07-07", time="11:00"),
    CalendarEvent(id="8", assetId="12", type="ipo", date="2026-07-07", time="15:00")
]


def generate_sparkline(change_percent: float, points: int = 8) -> List[dict]:
    result = []
    clamped_percent = max(-15.0, min(15.0, change_percent))
    max_visual_span = 30.0
    current_span = (clamped_percent / 15.0) * max_visual_span
    start_value = 50.0 - current_span
    end_value = 50.0 + current_span
    for i in range(points):
        t = i / (points - 1) if points > 1 else 0.0
        trend = start_value + (end_value - start_value) * t
        wave_intensity = max(abs(current_span) * 0.25, 2.0)
        wave = math.sin(t * math.pi) * wave_intensity
        noise = (random.random() - 0.5) * 3.0
        final_value = trend + wave + noise
        if i == 0:
            final_value = start_value
        if i == points - 1:
            final_value = end_value
        result.append({
            "timestamp": str(i + 1),
            "value": round(final_value, 2)
        })
    return result


def get_portfolio_assets_internal() -> List[PortfolioAsset]:
    assets = []
    for asset_id, asset in mock_asset_details.items():
        if asset["myPosition"] is not None:
            pos = asset["myPosition"]
            amount_str = f"{pos['amount']} $" if asset["category"] == "currency" else f"{pos['amount']} шт."
            assets.append(PortfolioAsset(
                id=asset["id"],
                category=asset["category"],
                name=asset["name"],
                iconUrl=asset["iconUrl"],
                amount=amount_str,
                avgPrice=pos["avgPrice"],
                currentPrice=asset["currentPrice"],
                totalValue=pos["totalValue"],
                changePercent=pos["totalChangePercent"]
            ))
    return assets


@app.get("/api/accounts", response_model=List[FinancialAccount])
async def get_accounts():
    return mock_accounts


@app.get("/api/daily-changes", response_model=DailyChanges)
async def get_daily_changes():
    return mock_daily_changes


@app.get("/api/assets/distribution", response_model=List[AssetGroup])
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


@app.get("/api/assets/portfolio/history", response_model=List[HistoricalPricePoint])
async def get_portfolio_history(period: ChartPeriod = "1М"):
    assets = get_portfolio_assets_internal()
    total_val = sum(asset.totalValue for asset in assets)
    return [
        HistoricalPricePoint(timestamp="Точка 1", value=round(total_val * 0.9, 2)),
        HistoricalPricePoint(timestamp="Точка 2", value=round(total_val * 0.95, 2)),
        HistoricalPricePoint(timestamp="Сейчас", value=round(total_val, 2))
    ]


@app.get("/api/assets/portfolio", response_model=PortfolioAssetsResponse)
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


@app.get("/api/assets/market", response_model=MarketAssetsResponse)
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
            iconUrl=detail["iconUrl"],
            invertOnDark=detail.get("invertOnDark", False),
            isFavorite=detail["isFavorite"],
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


@app.get("/api/assets/{asset_id}", response_model=AssetDetails)
async def get_asset_details(asset_id: str):
    asset = mock_asset_details.get(asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Актив не найден")
    return asset


@app.get("/api/assets/{asset_id}/history", response_model=List[HistoricalPricePoint])
async def get_asset_history(asset_id: str, period: ChartPeriod = "1М"):
    asset = mock_asset_details.get(asset_id)
    base_price = asset["currentPrice"] if asset else 300.0
    change_pct = asset["changePercent"] if asset else 0.0
    return generate_sparkline(change_pct, 10)


@app.post("/api/assets/{asset_id}/favorite", response_model=AssetDetails)
async def toggle_favorite(asset_id: str):
    asset = mock_asset_details.get(asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Актив не найден")
    asset["isFavorite"] = not asset["isFavorite"]
    return asset


@app.post("/api/assets/trade", response_model=AssetDetails)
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

    return asset


@app.get("/api/calendar/events", response_model=CalendarEventsResponse)
async def get_calendar_events(
        dateFrom: Optional[str] = None,
        dateTo: Optional[str] = None,
        types: Optional[List[CalendarEventType]] = Query(None)
):
    result = mock_calendar_events

    if dateFrom:
        result = [e for e in result if e.date >= dateFrom]
    if dateTo:
        result = [e for e in result if e.date <= dateTo]

    if types is not None:
        if len(types) == 0:
            return CalendarEventsResponse(data=[])
        result = [e for e in result if e.type in types]

    return CalendarEventsResponse(data=result)