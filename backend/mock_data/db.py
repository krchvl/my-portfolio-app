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
    CalendarEvent(id="1", assetId="5", type="report", datetime="2026-07-10T10:00:00Z"),
    CalendarEvent(id="2", assetId="3", type="meeting", datetime="2026-07-14T12:30:00Z"),
    CalendarEvent(id="3", assetId="7", type="coupon", datetime="2026-07-17T09:00:00Z", amount=720.0),
    CalendarEvent(id="4", assetId="14", type="report", datetime="2026-07-22T18:00:00Z"),
    CalendarEvent(id="5", assetId="4", type="report", datetime="2026-08-05T10:00:00Z"),
    CalendarEvent(id="6", assetId="10", type="dividend", datetime="2026-06-25T11:00:00Z", amount=450.0),
    CalendarEvent(id="7", assetId="10", type="meeting", datetime="2026-07-07T11:00:00Z"),
    CalendarEvent(id="8", assetId="12", type="ipo", datetime="2026-07-07T15:00:00Z")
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
    {
        "id": "tx_1782732240000",
        "accountId": "acc-1",
        "type": "buy",
        "title": "Газпром",
        "quantity": 10.0,
        "price": 145.3,
        "totalAmount": 1453.0 * 1.001,
        "date": "2026-06-29T11:24:00.000Z",
    },
    {
        "id": "tx_1782724500000",
        "accountId": "acc-2",
        "type": "topUp",
        "title": "Пополнение счета",
        "totalAmount": 50000.0,
        "date": "2026-06-29T09:15:00.000Z",
    },
    {
        "id": "tx_1782664920000",
        "accountId": "acc-1",
        "type": "buy",
        "title": "Яндекс",
        "quantity": 2.0,
        "price": 3950.0,
        "totalAmount": 7900.0 * 1.001,
        "date": "2026-06-28T16:42:00.000Z",
    },
    {
        "id": "tx_1782642600000",
        "accountId": "acc-1",
        "type": "dividend",
        "title": "ОФЗ 26241",
        "totalAmount": 1250.0,
        "date": "2026-06-28T10:30:00.000Z",
    },
    {
        "id": "tx_1778509200000",
        "accountId": "acc-1",
        "type": "sell",
        "title": "ВТБ",
        "quantity": 20.0,
        "price": 102.45,
        "totalAmount": 2049.0 * 1.001,
        "date": "2026-05-11T14:20:00.000Z",
    },
    {
        "id": "tx_1778415000000",
        "accountId": "acc-1",
        "type": "buy",
        "title": "Яндекс",
        "quantity": 3.0,
        "price": 2540.5,
        "totalAmount": 7621.5 * 1.001,
        "date": "2026-05-10T12:10:00.000Z",
    },
    {
        "id": "tx_1778319000000",
        "accountId": "acc-2",
        "type": "topUp",
        "title": "Пополнение счета",
        "totalAmount": 30000.0,
        "date": "2026-05-09T09:30:00.000Z",
    },
    {
        "id": "tx_1778265900000",
        "accountId": "acc-1",
        "type": "dividend",
        "title": "Amazon",
        "totalAmount": 950.0,
        "date": "2026-05-08T18:45:00.000Z",
    },
    {
        "id": "tx_1778156100000",
        "accountId": "acc-2",
        "type": "withdrawal",
        "title": "Вывод на карту",
        "totalAmount": 15000.0,
        "date": "2026-05-07T12:15:00.000Z",
    },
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
    "avatarUrl": "/user-image.png",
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
