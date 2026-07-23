from pydantic import BaseModel, Field, ConfigDict
from typing import Literal, List, Optional
from pydantic.alias_generators import to_camel

AssetCategory = Literal["shares", "etf", "bonds", "currency"]
ChartPeriod = Literal["1Д", "1Н", "1М", "1Г"]
CalendarEventType = Literal["dividend", "coupon", "report", "meeting", "ipo"]
NotificationCategory = Literal["all", "finance", "portfolio", "market", "system"]
NotificationStatus = Literal["all", "unread", "read"]
OperationType = Literal["buy", "sell", "topUp", "withdrawal", "dividend", "transfer"]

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
    datetime: str
    amount: Optional[int] = None

class CalendarEventsResponse(BaseModel):
    data: List[CalendarEvent]

class MarketNewsItem(BaseModel):
    id: str
    title: str
    source: str
    sourceUrl: str
    publishedAt: str
    assetId: str
    imageUrl: str
    ticker: Optional[str] = None
    companyName: Optional[str] = None

class MarketReportItem(BaseModel):
    id: str
    assetId: str
    date: str
    url: str
    companyName: Optional[str] = None
    logoUrl: Optional[str] = None
    invertOnDark: Optional[bool] = None

class MarketSentiment(BaseModel):
    value: int
    yesterdayValue: int

class MarketLeaderItem(BaseModel):
    id: str
    name: str
    ticker: str
    iconUrl: str
    currentPrice: float
    changePercent: float
    invertOnDark: Optional[bool] = None

class MarketIndicatorItem(BaseModel):
    id: str
    name: str
    currentPrice: float
    changePercent: float
    sparklineData: List[HistoricalPricePoint]

class Notification(BaseModel):
    id: str
    assetId: Optional[str] = None
    iconUrl: Optional[str] = None
    invertOnDark: Optional[bool] = None
    categoryAsset: Optional[AssetCategory] = None
    title: str
    description: str
    category: NotificationCategory
    isRead: bool
    createdAt: str

class NotificationStats(BaseModel):
    totalUnread: int

class AddNotificationArgs(BaseModel):
    id: Optional[str] = None
    title: str
    description: str
    category: NotificationCategory
    assetId: Optional[str] = None

class UpdateNotificationArgs(BaseModel):
    isRead: bool

class Operation(BaseModel):
    id: str
    accountId: str
    categoryAsset: Optional[AssetCategory] = None
    type: OperationType
    title: str
    iconUrl: Optional[str] = None
    invertOnDark: Optional[bool] = None
    quantity: Optional[float] = None
    price: Optional[float] = None
    totalAmount: float
    date: str

class OperationStatsType(BaseModel):
    totalCount: int
    buyCount: int
    buySum: float
    sellCount: int
    sellSum: float
    feeSum: float

class OperationsResponse(BaseModel):
    data: List[Operation]
    totalCount: int

class ActiveSession(BaseModel):
    id: str
    device: str
    browser: str
    os: str
    ip: str
    location: str
    lastActive: Optional[str] = None
    isCurrent: bool

class NotificationSettings(BaseModel):
    pushEnabled: bool
    emailEnabled: bool
    dividendAlerts: bool
    priceAlerts: bool

class User(BaseModel):
    id: str
    name: str
    email: str
    avatarUrl: Optional[str] = None
    notificationSettings: NotificationSettings
    activeSessions: List[ActiveSession]

class UpdateNotificationSettingsArgs(BaseModel):
    pushEnabled: Optional[bool] = None
    emailEnabled: Optional[bool] = None
    dividendAlerts: Optional[bool] = None
    priceAlerts: Optional[bool] = None

class TransferFundsArgs(BaseModel):
    fromAccountId: str = Field(..., alias="fromAccountId")
    toAccountId: str = Field(..., alias="toAccountId")
    amount: float = Field(..., gt=0)

    class Config:
        populate_by_name = True


class TopUpRequest(BaseModel):
    method: Literal["card", "sbp", "accountNumber"]
    accountId: str
    amount: float = Field(..., gt=0)
    cardNumber: Optional[str] = None
    expiry: Optional[str] = None
    cvc: Optional[str] = None
    saveCard: Optional[bool] = False
    phone: Optional[str] = None
    bank: Optional[str] = None

class BaseDTO(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
    )


class WithdrawRequestDTO(BaseDTO):
    method: Literal["card", "sbp", "accountNumber"]
    amount: float = Field(..., gt=0)

    card_number: Optional[str] = None
    expiry: Optional[str] = None
    cvc: Optional[str] = None
    save_card: Optional[bool] = False

    phone: Optional[str] = None
    bank: Optional[str] = None

    challenge_id: Optional[str] = None
    auth_method: Optional[Literal["pin", "2fa"]] = None
    code: Optional[str] = None


class WithdrawResponseDTO(BaseDTO):
    status: Literal["SUCCESS", "REQUIRES_VERIFICATION", "INVALID_CODE", "REJECTED"]
    message: Optional[str] = None
    challenge_id: Optional[str] = None
    attempts_left: Optional[int] = None
    operation: Optional[dict] = None
