from fastapi import APIRouter
from typing import List
from schemas import MarketNewsItem, MarketReportItem, MarketSentiment, MarketLeaderItem, MarketIndicatorItem, HistoricalPricePoint
from mock_data.db import market_news_raw, mock_asset_details, market_reports_raw, market_sentiment_mock, raw_market_indicators_raw

router = APIRouter(prefix="/api/market", tags=["Market & Analytics"])


@router.get("/news", response_model=List[MarketNewsItem])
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


@router.get("/reports", response_model=List[MarketReportItem])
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


@router.get("/sentiment", response_model=MarketSentiment)
async def get_market_sentiment():
    return market_sentiment_mock


@router.get("/leaders", response_model=List[MarketLeaderItem])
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


@router.get("/indicators", response_model=List[MarketIndicatorItem])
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
