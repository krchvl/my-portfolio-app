import math
import random
from datetime import datetime, timedelta
from typing import List
from schemas import PortfolioAsset
from .db import mock_asset_details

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

def parse_date(date_str: str) -> datetime:
    try:
        return datetime.fromisoformat(date_str.replace("Z", "+00:00"))
    except ValueError:
        return datetime.strptime(date_str, "%Y-%m-%d")

def get_portfolio_assets_internal() -> List[PortfolioAsset]:
    assets = []
    for asset_id, asset in mock_asset_details.items():
        if asset["myPosition"] is not None:
            pos = asset["myPosition"]
            amount_str = f"{int(pos['amount'])}"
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

def get_asset_data(title: str):
    for asset in mock_asset_details.values():
        if asset["name"].lower() == title.lower():
            return {
                "iconUrl": asset["iconUrl"],
                "invertOnDark": asset.get("invertOnDark", False),
                "categoryAsset": asset["category"]
            }
    return {}
