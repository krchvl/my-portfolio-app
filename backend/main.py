import math
import random
from datetime import datetime, timedelta
from fastapi import FastAPI, Query, HTTPException, Form, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from schemas import (
    FinancialAccount, DailyChanges, AssetGroup, ChartPeriod,
    HistoricalPricePoint, PortfolioAsset, AssetDetails, MarketAsset,
    TradeAssetArgs, PortfolioAssetsResponse, MarketAssetsResponse,
    CalendarEvent, CalendarEventsResponse, CalendarEventType,
    MarketNewsItem, MarketReportItem, MarketSentiment, MarketLeaderItem,
    MarketIndicatorItem, Notification, NotificationStats, NotificationCategory,
    NotificationStatus, AddNotificationArgs, UpdateNotificationArgs,
    Operation, OperationStatsType, OperationsResponse, OperationType, AssetCategory,
    User, NotificationSettings, ActiveSession, UpdateNotificationSettingsArgs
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
    },
    "4": {
        "id": "4", "category": "shares", "name": "Сбербанк", "ticker": "SBER", "iconUrl": "/logos/sber.png",
        "description": "Сбербанк — крупнейший банк России.",
        "currentPrice": 327.45, "changeAbsolute": 36.15, "changePercent": 12.45, "isFavorite": False,
        "metrics": {"marketCap": "7,21 трлн ₽", "pe": 5.21, "dividendYield": 10.2, "eps": 62.75},
        "myPosition": {"amount": 10.0, "avgPrice": 300.5, "totalValue": 3274.5, "totalChangeAbsolute": 269.5,
                       "totalChangePercent": 8.96}
    },
    "7": {
        "id": "7", "category": "bonds", "name": "ОФЗ 26241", "ticker": "SU26241RMFS8", "iconUrl": "/logos/minfin.svg",
        "description": "Облигации Федерального Займа.",
        "currentPrice": 1024.35, "changeAbsolute": -25.6, "changePercent": -2.44, "isFavorite": False,
        "metrics": {"marketCap": "750 млрд ₽", "pe": 0.0, "dividendYield": 9.5, "eps": 0.0},
        "myPosition": {"amount": 15.0, "avgPrice": 1050.0, "totalValue": 15365.25, "totalChangeAbsolute": -384.75,
                       "totalChangePercent": -2.44}
    },
    "8": {
        "id": "8", "category": "bonds", "name": "Золото", "ticker": "GLDRUB_TOM", "iconUrl": None,
        "description": "Биржевое золото на Московской бирже.",
        "currentPrice": 6840.2, "changeAbsolute": -54.3, "changePercent": -0.79, "isFavorite": False,
        "metrics": {"marketCap": "—", "pe": 0.0, "dividendYield": 0.0, "eps": 0.0},
        "myPosition": None
    },
    "9": {
        "id": "9", "category": "shares", "name": "Apple Inc.", "ticker": "AAPL", "iconUrl": "/logos/apple.svg",
        "description": "Apple Inc. — американская корпорация.",
        "currentPrice": 17884.2, "changeAbsolute": 875.5, "changePercent": 5.2, "isFavorite": True,
        "metrics": {"marketCap": "2.95 трлн $", "pe": 28.4, "dividendYield": 0.55, "eps": 6.13},
        "myPosition": None
    },
    "10": {
        "id": "10", "category": "shares", "name": "Лукойл", "ticker": "LKOH", "iconUrl": "/logos/lukoil.svg",
        "description": "Лукойл — нефтяная компания России.",
        "currentPrice": 7600.0, "changeAbsolute": 120.0, "changePercent": 1.6, "isFavorite": False,
        "metrics": {"marketCap": "5.6 трлн ₽", "pe": 6.2, "dividendYield": 11.2, "eps": 1225.0},
        "myPosition": None
    },
    "11": {
        "id": "11", "category": "etf", "name": "SPDR S&P 500 ETF", "ticker": "SPY", "iconUrl": None,
        "description": "SPDR S&P 500 ETF Trust — биржевой фонд.",
        "currentPrice": 50123.5, "changeAbsolute": 1120.0, "changePercent": 2.29, "isFavorite": False,
        "metrics": {"marketCap": "502 млрд $", "pe": 24.1, "dividendYield": 1.32, "eps": 0.0},
        "myPosition": {"amount": 3.0, "avgPrice": 49000.0, "totalValue": 150370.5, "totalChangeAbsolute": 3370.5,
                       "totalChangePercent": 2.29}
    },
    "12": {
        "id": "12", "category": "shares", "name": "Amazon", "ticker": "AMZN", "iconUrl": "/logos/amazon.png",
        "description": "Amazon — e-commerce гигант.",
        "currentPrice": 225.3, "changeAbsolute": 3.5, "changePercent": 1.58, "isFavorite": False,
        "metrics": {"marketCap": "2.3 трлн $", "pe": 40.2, "dividendYield": 0.0, "eps": 5.6},
        "myPosition": None
    },
    "14": {
        "id": "14", "category": "shares", "name": "Яндекс", "ticker": "YDEX", "iconUrl": "/logos/yandex.svg",
        "description": "Яндекс — ведущая российская IT-компания.",
        "currentPrice": 4120.5, "changeAbsolute": 145.2, "changePercent": 3.65, "isFavorite": False,
        "metrics": {"marketCap": "1.48 трлн ₽", "pe": 18.3, "dividendYield": 1.9, "eps": 225.1},
        "myPosition": None
    },
    "15": {
        "id": "15", "category": "shares", "name": "Microsoft", "ticker": "MSFT", "iconUrl": "/logos/microsoft.png",
        "description": "Microsoft — глобальная IT-корпорация.",
        "currentPrice": 505.2, "changeAbsolute": 6.8, "changePercent": 1.36, "isFavorite": True,
        "metrics": {"marketCap": "3.75 трлн $", "pe": 32.1, "dividendYield": 0.7, "eps": 15.8},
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

market_sentiment_mock = MarketSentiment(value=67, yesterdayValue=61)

market_news_raw = [
    {"id": "mn-1", "assetId": "9",
     "title": "Apple отчиталась о рекордной выручке за второй квартал благодаря росту сервисов", "source": "Эксперт",
     "sourceUrl": "https://expert.ru/news/apple-otchitalas-o-rekordnoy-vyruchke-za-kvartal",
     "publishedAt": "2026-07-15T07:00:00Z", "imageUrl": "/news/apple.jpg"},
    {"id": "mn-2", "assetId": "1",
     "title": "Капитализация NVIDIA превысила исторический максимум на фоне спроса на новые ИИ-чипы",
     "source": "РБК Инвестиции", "sourceUrl": "https://www.rbc.ru/quote/news/article/686e72379a7947ccc74b056c",
     "publishedAt": "2026-07-15T04:00:00Z", "imageUrl": "/news/nvidia.jpg"},
    {"id": "mn-3", "assetId": "14", "title": "«Яндекс» планирует запуск виртуального оператора...",
     "source": "Коммерсантъ", "sourceUrl": "https://www.kommersant.ru/doc/8604898",
     "publishedAt": "2026-07-15T02:00:00Z", "imageUrl": "/news/yandex.jpg"}
]

market_reports_raw = [
    {"id": "mr-1", "assetId": "1", "date": "2026-05-20T10:00:00Z",
     "url": "https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-first-quarter-fiscal-2027"},
    {"id": "mr-2", "assetId": "2", "date": "2026-06-25T08:30:00Z",
     "url": "https://www.vtb.ru/about/press/news/?id=212121"},
    {"id": "mr-3", "assetId": "14", "date": "2026-04-28T12:00:00Z",
     "url": "https://yastatic.net/s3/ir-docs/docs/2026/847f189a3b090d07d2c9125d942f2de2/1Q25_Press_Release_ENG_short_942f.pdf"},
    {"id": "mr-4", "assetId": "9", "date": "2026-06-04T15:00:00Z",
     "url": "https://www.apple.com/newsroom/2026/06/app-store-ecosystem-reaches-1-point-4-trillion-usd-as-developers-thrive-globally/"},
    {"id": "mr-5", "assetId": "12", "date": "2026-04-29T13:45:00Z",
     "url": "https://ir.aboutamazon.com/news-release/news-release-details/2026/Amazon-com-Announces-First-Quarter-Results/default.aspx"}
]

raw_market_indicators_raw = [
    {"id": "ind-1", "name": "МосБиржа", "currentPrice": 3214.56, "changePercent": 1.24,
     "sparklineData": [{"timestamp": "1", "value": 3175.19}, {"timestamp": "2", "value": 3120.0},
                       {"timestamp": "3", "value": 3150.0}, {"timestamp": "4", "value": 3080.0},
                       {"timestamp": "5", "value": 3260.0}, {"timestamp": "6", "value": 3214.56}]},
    {"id": "ind-2", "name": "S&P 500", "currentPrice": 5308.15, "changePercent": 0.89,
     "sparklineData": [{"timestamp": "1", "value": 5261.32}, {"timestamp": "2", "value": 5100.0},
                       {"timestamp": "3", "value": 5240.0}, {"timestamp": "4", "value": 5210.0},
                       {"timestamp": "5", "value": 5290.0}, {"timestamp": "6", "value": 5308.15}]},
    {"id": "ind-3", "name": "NASDAQ 100", "currentPrice": 18743.12, "changePercent": 1.15,
     "sparklineData": [{"timestamp": "1", "value": 18530.02}, {"timestamp": "2", "value": 18200.0},
                       {"timestamp": "3", "value": 18900.0}, {"timestamp": "4", "value": 18300.0},
                       {"timestamp": "5", "value": 18850.0}, {"timestamp": "6", "value": 18743.12}]},
    {"id": "ind-4", "name": "Нефть Brent", "currentPrice": 82.45, "changePercent": -0.35,
     "sparklineData": [{"timestamp": "1", "value": 82.74}, {"timestamp": "2", "value": 86.5},
                       {"timestamp": "3", "value": 85.0}, {"timestamp": "4", "value": 84.2},
                       {"timestamp": "5", "value": 81.0}, {"timestamp": "6", "value": 82.45}]},
    {"id": "8", "name": "Золото", "currentPrice": -1.0, "changePercent": -1.0,
     "sparklineData": [{"timestamp": "1", "value": 2404.41}, {"timestamp": "2", "value": 2320.0},
                       {"timestamp": "3", "value": 2310.0}, {"timestamp": "4", "value": 2350.0},
                       {"timestamp": "5", "value": 2365.0}, {"timestamp": "6", "value": 2385.4}]}
]

mock_notifications = [
    {"id": "nt-1", "title": "Сбербанк вырос на 3.24%", "description": "Цена достигла 327,45 ₽ (+10,25 ₽)",
     "category": "finance", "isRead": False, "createdAt": "2026-07-07T11:40:00.000Z", "assetId": "4"},
    {"id": "nt-2", "title": "Дивиденды зачислены", "description": "Газпром выплатил вам 1 250 ₽",
     "category": "portfolio", "isRead": False, "createdAt": "2026-07-07T10:55:00.000Z", "assetId": "3"},
    {"id": "nt-3", "title": "Куплен ETF SPY", "description": "3 шт. по цене 45 875 ₽", "category": "portfolio",
     "isRead": False, "createdAt": "2026-07-07T10:32:00.000Z", "assetId": "11"},
    {"id": "nt-4", "title": "Цена Apple достигла вашей цели", "description": "Текущая цена 18 450 ₽",
     "category": "market", "isRead": True, "createdAt": "2026-07-06T18:45:00.000Z", "assetId": "9"},
    {"id": "nt-5", "title": "Отчёт Microsoft", "description": "Сегодня после закрытия рынка", "category": "market",
     "isRead": True, "createdAt": "2026-07-06T10:00:00.000Z", "assetId": "15"},
    {"id": "nt-6", "title": "Купон по ОФЗ 26241", "description": "Начисление 950 ₽ через 7 дней", "category": "finance",
     "isRead": True, "createdAt": "2026-06-06T09:15:00.000Z", "assetId": "7"},
    {"id": "nt-7", "title": "Заседание ЦБ РФ", "description": "15 июня в 15:00 мск", "category": "system",
     "isRead": True, "createdAt": "2026-06-05T16:20:00.000Z", "assetId": None},
    {"id": "nt-8", "title": "Новый инструмент доступен", "description": "IPO: TechNova — начало торгов 30 июня",
     "category": "system", "isRead": True, "createdAt": "2026-06-05T11:05:00.000Z", "assetId": None}
]

base_operations = [
    {"id": "tx_8f21a9c4", "accountId": "acc-1", "type": "buy", "title": "Газпром", "quantity": 10.0, "price": 145.3,
     "totalAmount": 1453.0 * 1.001, "date": "2026-06-29T11:24:00.000Z"},
    {"id": "tx_3e5b710f", "accountId": "acc-2", "type": "topUp", "title": "Пополнение счета", "totalAmount": 50000.0,
     "date": "2026-06-29T09:15:00.000Z"},
    {"id": "tx_a4d96c2b", "accountId": "acc-1", "type": "buy", "title": "Яндекс", "quantity": 2.0, "price": 3950.0,
     "totalAmount": 7900.0 * 1.001, "date": "2026-06-28T16:42:00.000Z"},
    {"id": "tx_1c8e30fa", "accountId": "acc-1", "type": "dividend", "title": "ОФЗ 26241", "totalAmount": 1250.0,
     "date": "2026-06-28T10:30:00.000Z"},
    {"id": "tx_7b0d54e1", "accountId": "acc-1", "type": "sell", "title": "ВТБ", "quantity": 20.0, "price": 102.45,
     "totalAmount": 2049.0 * 1.001, "date": "2026-05-11T14:20:00.000Z"},
    {"id": "tx_9e2f63b8", "accountId": "acc-1", "type": "buy", "title": "Яндекс", "quantity": 3.0, "price": 2540.5,
     "totalAmount": 7621.5 * 1.001, "date": "2026-05-10T12:10:00.000Z"},
    {"id": "tx_5c1a8d42", "accountId": "acc-2", "type": "topUp", "title": "Пополнение счета", "totalAmount": 30000.0,
     "date": "2026-05-09T09:30:00.000Z"},
    {"id": "tx_2f4b0e97", "accountId": "acc-1", "type": "dividend", "title": "Amazon", "totalAmount": 950.0,
     "date": "2026-05-08T18:45:00.000Z"},
    {"id": "tx_6d3c7a5b", "accountId": "acc-2", "type": "withdrawal", "title": "Вывод на карту", "totalAmount": 15000.0,
     "date": "2026-05-07T12:15:00.000Z"}
]


def get_asset_data(title: str):
    for asset in mock_asset_details.values():
        if asset["name"].lower() == title.lower():
            return {
                "iconUrl": asset["iconUrl"],
                "invertOnDark": asset.get("invertOnDark", False),
                "categoryAsset": asset["category"]
            }
    return {}


mock_operations = []
for op in base_operations:
    extended = op.copy()
    if op["type"] in ["buy", "sell", "dividend"]:
        extended.update(get_asset_data(op["title"]))
    mock_operations.append(extended)

mock_user_data = {
    "id": "user-0",
    "name": "Иван Иванов",
    "email": "ivan@example.com",
    "avatarUrl": "/logos/avatar.png",
    "notificationSettings": {
        "pushEnabled": True,
        "emailEnabled": True,
        "dividendAlerts": True,
        "priceAlerts": False,
    },
    "activeSessions": [
        {
            "id": "session-1",
            "device": "MacBook M2",
            "browser": "Orion",
            "os": "macOS",
            "ip": "192.168.1.1",
            "location": "Москва, Россия",
            "isCurrent": True,
        },
        {
            "id": "session-2",
            "device": "iPhone 15",
            "browser": "Safari",
            "os": "iOS",
            "ip": "192.168.1.2",
            "location": "Санкт-Петербург, Россия",
            "lastActive": "2026-07-15T07:00:00Z",
            "isCurrent": False,
        },
        {
            "id": "session-3",
            "device": "PC Desktop",
            "browser": "Chrome",
            "os": "Windows",
            "ip": "192.168.1.3",
            "location": "Нижний Новгород, Россия",
            "lastActive": "2026-07-14T09:00:00Z",
            "isCurrent": False,
        }
    ]
}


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


@app.get("/api/market/news", response_model=List[MarketNewsItem])
async def get_analytics_news():
    news_items = []
    for news in market_news_raw:
        asset = mock_asset_details.get(news["assetId"])
        news_items.append(MarketNewsItem(
            id=news["id"],
            assetId=news["assetId"],
            title=news["title"],
            source=news["source"],
            sourceUrl=news["sourceUrl"],
            publishedAt=news["publishedAt"],
            imageUrl=news["imageUrl"],
            ticker=asset["ticker"] if asset else "MARKET",
            companyName=asset["name"] if asset else "Рыночный контекст"
        ))
    return news_items


@app.get("/api/market/reports", response_model=List[MarketReportItem])
async def get_company_reports():
    reports = []
    for report in market_reports_raw:
        asset = mock_asset_details.get(report["assetId"])
        reports.append(MarketReportItem(
            id=report["id"],
            assetId=report["assetId"],
            date=report["date"],
            url=report["url"],
            companyName=asset["name"] if asset else "Неизвестная компания",
            logoUrl=asset["iconUrl"] if asset else "",
            invertOnDark=asset.get("invertOnDark", False) if asset else False
        ))
    return reports


@app.get("/api/market/sentiment", response_model=MarketSentiment)
async def get_market_sentiment():
    return market_sentiment_mock


@app.get("/api/market/leaders", response_model=List[MarketLeaderItem])
async def get_market_leaders():
    sorted_assets = sorted(mock_asset_details.values(), key=lambda a: a["changePercent"], reverse=True)
    leaders = []
    for asset in sorted_assets[:5]:
        leaders.append(MarketLeaderItem(
            id=asset["id"],
            name=asset["name"],
            ticker=asset["ticker"],
            iconUrl=asset["iconUrl"] if asset["iconUrl"] else "",
            currentPrice=asset["currentPrice"],
            changePercent=asset["changePercent"],
            invertOnDark=asset.get("invertOnDark", False)
        ))
    return leaders


@app.get("/api/market/indicators", response_model=List[MarketIndicatorItem])
async def get_market_indicators():
    indicators = []
    for indicator in raw_market_indicators_raw:
        asset = mock_asset_details.get(indicator["id"])
        indicators.append(MarketIndicatorItem(
            id=indicator["id"],
            name=indicator["name"],
            currentPrice=asset["currentPrice"] if asset else indicator["currentPrice"],
            changePercent=asset["changePercent"] if asset else indicator["changePercent"],
            sparklineData=[HistoricalPricePoint(timestamp=p["timestamp"], value=p["value"]) for p in
                           indicator["sparklineData"]]
        ))
    return indicators


@app.get("/api/notifications", response_model=List[Notification])
async def get_notifications(
        category: NotificationCategory = "all",
        status: NotificationStatus = "all"
):
    result = mock_notifications

    if category != "all":
        result = [n for n in result if n["category"] == category]

    if status == "unread":
        result = [n for n in result if not n["isRead"]]
    elif status == "read":
        result = [n for n in result if n["isRead"]]

    result = sorted(result, key=lambda n: n["createdAt"], reverse=True)
    result = sorted(result, key=lambda n: n["isRead"])

    extended = []
    for n in result:
        asset = mock_asset_details.get(n["assetId"]) if n["assetId"] else None
        extended.append(Notification(
            id=n["id"],
            assetId=n["assetId"],
            title=n["title"],
            description=n["description"],
            category=n["category"],
            isRead=n["isRead"],
            createdAt=n["createdAt"],
            iconUrl=asset["iconUrl"] if asset else None,
            invertOnDark=asset.get("invertOnDark", False) if asset else None,
            categoryAsset=asset["category"] if asset else None
        ))
    return extended


@app.get("/api/notifications/stats", response_model=NotificationStats)
async def get_notification_stats():
    total_unread = sum(1 for n in mock_notifications if not n["isRead"])
    return NotificationStats(totalUnread=total_unread)


@app.post("/api/notifications/{id}/read", response_model=Notification)
async def mark_as_read(id: str):
    for n in mock_notifications:
        if n["id"] == id:
            n["isRead"] = True
            asset = mock_asset_details.get(n["assetId"]) if n["assetId"] else None
            return Notification(
                id=n["id"],
                assetId=n["assetId"],
                title=n["title"],
                description=n["description"],
                category=n["category"],
                isRead=n["isRead"],
                createdAt=n["createdAt"],
                iconUrl=asset["iconUrl"] if asset else None,
                invertOnDark=asset.get("invertOnDark", False) if asset else None,
                categoryAsset=asset["category"] if asset else None
            )
    raise HTTPException(status_code=404, detail="Уведомление не найдено")


@app.post("/api/notifications/read-all")
async def mark_all_as_read():
    for n in mock_notifications:
        n["isRead"] = True
    return {"status": "ok"}


@app.post("/api/notifications", response_model=Notification)
async def add_notification(args: AddNotificationArgs):
    new_id = args.id if args.id else f"nt-{int(datetime.utcnow().timestamp() * 1000)}"
    new_n = {
        "id": new_id,
        "title": args.title,
        "description": args.description,
        "category": args.category,
        "isRead": False,
        "createdAt": datetime.utcnow().isoformat() + "Z",
        "assetId": args.assetId
    }
    mock_notifications.insert(0, new_n)

    asset = mock_asset_details.get(args.assetId) if args.assetId else None
    return Notification(
        id=new_n["id"],
        assetId=new_n["assetId"],
        title=new_n["title"],
        description=new_n["description"],
        category=new_n["category"],
        isRead=new_n["isRead"],
        createdAt=new_n["createdAt"],
        iconUrl=asset["iconUrl"] if asset else None,
        invertOnDark=asset.get("invertOnDark", False) if asset else None,
        categoryAsset=asset["category"] if asset else None
    )


@app.patch("/api/notifications/{id}")
async def update_notification(id: str, args: UpdateNotificationArgs):
    for n in mock_notifications:
        if n["id"] == id:
            n["isRead"] = args.isRead
            return {"status": "ok"}
    raise HTTPException(status_code=404, detail="Уведомление не найдено")


def parse_date(date_str: str) -> datetime:
    try:
        return datetime.fromisoformat(date_str.replace("Z", "+00:00"))
    except ValueError:
        return datetime.strptime(date_str, "%Y-%m-%d")


@app.get("/api/operations", response_model=OperationsResponse)
async def get_operations(
        search: str = "",
        types: Optional[List[OperationType]] = Query(None),
        instruments: Optional[List[AssetCategory]] = Query(None),
        dateFrom: Optional[str] = None,
        dateTo: Optional[str] = None,
        amountFrom: Optional[float] = None,
        amountTo: Optional[float] = None,
        periodType: Optional[str] = None,
        page: int = 1,
        limit: int = 10
):
    result = mock_operations

    if search.strip():
        query = search.lower().strip()
        result = [op for op in result if query in op["title"].lower()]

    if types is not None:
        if len(types) == 0:
            return OperationsResponse(data=[], totalCount=0)
        result = [op for op in result if op["type"] in types]

    if instruments is not None:
        if len(instruments) > 0 and len(instruments) < 4:
            result = [op for op in result if op.get("categoryAsset") and op["categoryAsset"] in instruments]
        elif len(instruments) == 0:
            result = [op for op in result if not op.get("categoryAsset")]

    now = datetime.utcnow()
    today_start = datetime(now.year, now.month, now.day)

    if periodType and periodType != "custom":
        if periodType == "today":
            result = [op for op in result if parse_date(op["date"]) >= today_start]
        elif periodType == "yesterday":
            yesterday_start = today_start - timedelta(days=1)
            result = [op for op in result if yesterday_start <= parse_date(op["date"]) < today_start]
        elif periodType == "week":
            week_start = today_start - timedelta(days=7)
            result = [op for op in result if parse_date(op["date"]) >= week_start]
        elif periodType == "month":
            month_start = today_start - timedelta(days=30)
            result = [op for op in result if parse_date(op["date"]) >= month_start]
        elif periodType == "quarter":
            quarter_start = today_start - timedelta(days=90)
            result = [op for op in result if parse_date(op["date"]) >= quarter_start]
        elif periodType == "year":
            year_start = today_start - timedelta(days=365)
            result = [op for op in result if parse_date(op["date"]) >= year_start]

    if periodType == "custom" or not periodType:
        if dateFrom:
            from_time = parse_date(dateFrom)
            result = [op for op in result if parse_date(op["date"]) >= from_time]
        if dateTo:
            to_time = parse_date(dateTo)
            result = [op for op in result if parse_date(op["date"]) <= to_time]

    if amountFrom is not None:
        result = [op for op in result if op["totalAmount"] >= amountFrom]
    if amountTo is not None:
        result = [op for op in result if op["totalAmount"] <= amountTo]

    total_count = len(result)
    start = (page - 1) * limit
    end = start + limit
    paginated = result[start:end]

    return OperationsResponse(
        data=[Operation(**op) for op in paginated],
        totalCount=total_count
    )


@app.get("/api/operations/stats", response_model=OperationStatsType)
async def get_operation_stats():
    buy_count = 0
    buy_sum = 0.0
    sell_count = 0
    sell_sum = 0.0
    fee_sum = 0.0

    for op in mock_operations:
        if op["type"] == "buy":
            buy_count += 1
            buy_sum += op["totalAmount"]
            fee_sum += op["totalAmount"] * 0.001
        elif op["type"] == "sell":
            sell_count += 1
            sell_sum += op["totalAmount"]
            fee_sum += op["totalAmount"] * 0.001

    return OperationStatsType(
        totalCount=len(mock_operations),
        buyCount=buy_count,
        buySum=round(buy_sum, 2),
        sellCount=sell_count,
        sellSum=round(sell_sum, 2),
        feeSum=round(fee_sum, 2)
    )


@app.get("/api/user/profile", response_model=User)
async def get_user_profile():
    return mock_user_data


@app.post("/api/user/profile", response_model=User)
async def update_profile(
        name: Optional[str] = Form(None),
        email: Optional[str] = Form(None),
        avatar: Optional[UploadFile] = File(None)
):
    if name:
        mock_user_data["name"] = name
    if email:
        mock_user_data["email"] = email
    if avatar and avatar.filename:
        mock_user_data["avatarUrl"] = f"/uploads/{avatar.filename}"
    return mock_user_data


@app.patch("/api/user/profile/notifications", response_model=User)
async def update_notification_settings(args: UpdateNotificationSettingsArgs):
    settings = mock_user_data["notificationSettings"]
    if args.pushEnabled is not None:
        settings["pushEnabled"] = args.pushEnabled
    if args.emailEnabled is not None:
        settings["emailEnabled"] = args.emailEnabled
    if args.dividendAlerts is not None:
        settings["dividendAlerts"] = args.dividendAlerts
    if args.priceAlerts is not None:
        settings["priceAlerts"] = args.priceAlerts
    return mock_user_data


@app.post("/api/user/sessions/{session_id}/terminate", response_model=User)
async def terminate_session(session_id: str):
    mock_user_data["activeSessions"] = [
        s for s in mock_user_data["activeSessions"] if s["id"] != session_id
    ]
    return mock_user_data


@app.post("/api/user/sessions/terminate-all", response_model=User)
async def terminate_all_sessions():
    mock_user_data["activeSessions"] = [
        s for s in mock_user_data["activeSessions"] if s["isCurrent"]
    ]
    return mock_user_data