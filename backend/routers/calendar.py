from fastapi import APIRouter, Query
from typing import List, Optional
from schemas import CalendarEventsResponse, CalendarEventType
from mock_data.db import mock_calendar_events

router = APIRouter(prefix="/api/calendar", tags=["Calendar"])


@router.get("/events", response_model=CalendarEventsResponse)
async def get_calendar_events(
        dateFrom: Optional[str] = None,
        dateTo: Optional[str] = None,
        types: Optional[List[CalendarEventType]] = Query(None)
):
    result = mock_calendar_events

    if dateFrom:
        result = [e for e in result if e.datetime >= dateFrom]
    if dateTo:
        result = [e for e in result if e.datetime <= dateTo]

    if types is not None:
        if len(types) == 0:
            return CalendarEventsResponse(data=[])
        result = [e for e in result if e.type in types]

    return CalendarEventsResponse(data=result)
