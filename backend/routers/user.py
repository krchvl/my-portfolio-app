from fastapi import APIRouter, Form, UploadFile, File
from typing import Optional
from schemas import User, UpdateNotificationSettingsArgs
from mock_data.db import mock_user_data

router = APIRouter(prefix="/api/user", tags=["User Profile"])


@router.get("/profile", response_model=User)
async def get_user_profile():
    return mock_user_data


@router.post("/profile", response_model=User)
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


@router.patch("/profile/notifications", response_model=User)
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


@router.post("/sessions/{session_id}/terminate", response_model=User)
async def terminate_session(session_id: str):
    mock_user_data["activeSessions"] = [
        s for s in mock_user_data["activeSessions"] if s["id"] != session_id
    ]
    return mock_user_data


@router.post("/sessions/terminate-all", response_model=User)
async def terminate_all_sessions():
    mock_user_data["activeSessions"] = [
        s for s in mock_user_data["activeSessions"] if s["isCurrent"]
    ]
    return mock_user_data
