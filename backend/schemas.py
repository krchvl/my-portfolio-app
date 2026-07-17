from pydantic import BaseModel
from typing import Literal, List, Optional

AssetCategory = Literal["shares", "etf", "bonds", "currency"]
ChartPeriod = Literal["1Д", "1Н", "1М", "1Г"]
CalendarEventType = Literal["dividend", "coupon", "report", "meeting", "ipo"]

class FinancialAccount(BaseModel):
    id: str
    type: Literal["investment", "regular"]
    balance: float
    changeAmount: float
    changePercent: float

class DailyChanges(BaseModel):
    profitPercent: float
    profitCurrency: float
    income: float
    loss: float
    dividends: float

class AssetGroup(BaseModel):
    category: AssetCategory
    value: float
    percent: float

class HistoricalPricePoint(BaseModel):
    timestamp: str
    value: float

class PortfolioAsset(BaseModel):
    id: str
    category: AssetCategory
    name: str
    iconUrl: Optional[str] = None
    amount: str
    avgPrice: float
    currentPrice: float
    totalValue: float
    changePercent: float

class AssetMetrics(BaseModel):
    marketCap: str
    pe: float
    dividendYield: float
    eps: float

class PositionDetails(BaseModel):
    amount: float
    totalValue: float
    avgPrice: float
    totalChangeAbsolute: float
    totalChangePercent: float

class AssetDetails(BaseModel):
    id: str
    category: AssetCategory
    name: str
    iconUrl: Optional[str] = None
    invertOnDark: Optional[bool] = False
    ticker: str
    description: str
    currentPrice: float
    changeAbsolute: float
    changePercent: float
    isFavorite: bool
    metrics: AssetMetrics
    myPosition: Optional[PositionDetails] = None

class MarketAsset(BaseModel):
    id: str
    category: AssetCategory
    name: str
    ticker: str
    currentPrice: float
    changePercent: float
    isFavorite: bool
    iconUrl: Optional[str] = None
    invertOnDark: Optional[bool] = False
    sparklineData: List[HistoricalPricePoint]

class TradeAssetArgs(BaseModel):
    assetId: str
    quantity: float
    type: Literal["buy", "sell"]

class PortfolioAssetsResponse(BaseModel):
    data: List[PortfolioAsset]
    totalCount: int

class MarketAssetsResponse(BaseModel):
    data: List[MarketAsset]
    totalCount: int

class CalendarEvent(BaseModel):
    id: str
    assetId: str
    type: CalendarEventType
    date: str
    time: Optional[str] = None
    amount: Optional[float] = None

class CalendarEventsResponse(BaseModel):
    data: List[CalendarEvent]