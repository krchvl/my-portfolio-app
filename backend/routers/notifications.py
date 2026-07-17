from fastapi import APIRouter, HTTPException
from typing import List
from datetime import datetime
from schemas import (
    Notification, NotificationStats, NotificationCategory,
    NotificationStatus, AddNotificationArgs, UpdateNotificationArgs
)
from mock_data.db import mock_notifications, mock_asset_details

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


@router.get("", response_model=List[Notification])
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


@router.get("/stats", response_model=NotificationStats)
async def get_notification_stats():
    total_unread = sum(1 for n in mock_notifications if not n["isRead"])
    return NotificationStats(totalUnread=total_unread)


@router.post("/read-all")
async def mark_all_as_read():
    for n in mock_notifications:
        n["isRead"] = True
    return {"status": "ok"}


@router.post("", response_model=Notification)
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


@router.post("/{id}/read", response_model=Notification)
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


@router.patch("/{id}")
async def update_notification(id: str, args: UpdateNotificationArgs):
    for n in mock_notifications:
        if n["id"] == id:
            n["isRead"] = args.isRead
            return {"status": "ok"}
    raise HTTPException(status_code=404, detail="Уведомление не найдено")
