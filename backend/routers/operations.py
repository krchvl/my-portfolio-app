from fastapi import APIRouter, Query
from typing import List, Optional
from schemas import OperationsResponse, OperationStatsType, OperationType, AssetCategory, Operation
from mock_data.db import mock_operations
from mock_data.utils import parse_date

router = APIRouter(prefix="/api/operations", tags=["Operations"])


@router.get("", response_model=OperationsResponse)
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
    from datetime import datetime, timedelta
    result = mock_operations

    if search.strip():
        query = search.lower().strip()
        result = [op for op in result if query in op["title"].lower()]

    if types is not None:
        if len(types) == 0:
            return OperationsResponse(data=[], totalCount=0)
        result = [op for op in result if op["type"] in types]

    if instruments is not None:
      if 0 < len(instruments) < 4:
          result = [
              op for op in result
              if op.get("categoryAsset") in instruments or op.get("categoryAsset") is None
          ]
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


@router.get("/stats", response_model=OperationStatsType)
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
