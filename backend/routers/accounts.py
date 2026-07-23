from fastapi import APIRouter, status, HTTPException
from typing import List
from schemas import FinancialAccount, DailyChanges, AssetGroup, TransferFundsArgs, Operation, TopUpRequest, WithdrawRequestDTO, WithdrawResponseDTO
from mock_data.db import mock_accounts, mock_daily_changes, mock_operations
from mock_data.utils import get_portfolio_assets_internal
from datetime import datetime, timezone
import asyncio
import time

router = APIRouter(prefix="/api", tags=["Accounts"])

withdrawal_history: list[float] = []
active_challenges: dict[str, dict] = {}

MOCK_PIN = "123456"
MOCK_2FA = "654321"
MAX_ATTEMPTS = 3

@router.get("/accounts", response_model=List[FinancialAccount])
async def get_accounts():
    return mock_accounts


@router.get("/daily-changes", response_model=DailyChanges)
async def get_daily_changes():
    return mock_daily_changes


@router.get("/assets/distribution", response_model=List[AssetGroup])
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

@router.post("/accounts/transfer")
async def transfer_funds(args: TransferFundsArgs):
    if args.fromAccountId == args.toAccountId:
        raise HTTPException(
            status_code=400,
            detail="Выберите разные счета для перевода"
        )

    from_acc = next((acc for acc in mock_accounts if acc.id == args.fromAccountId), None)
    to_acc = next((acc for acc in mock_accounts if acc.id == args.toAccountId), None)

    if not from_acc or not to_acc:
        raise HTTPException(
            status_code=404,
            detail="Один или оба счета не найдены"
        )

    if from_acc.balance < args.amount:
        raise HTTPException(
            status_code=400,
            detail="Недостаточно средств на счете списания"
        )

    from_acc.balance = round(from_acc.balance - args.amount, 2)
    to_acc.balance = round(to_acc.balance + args.amount, 2)

    now_iso = datetime.utcnow().isoformat() + "Z"
    timestamp_id = int(datetime.utcnow().timestamp() * 1000)

    op_from = {
        "id": f"tx_{timestamp_id}",
        "accountId": from_acc.id,
        "targetAccountId": to_acc.id,
        "type": "transfer",
        "category": "transfer",
        "title": f"Перевод на {to_acc.name if hasattr(to_acc, 'name') else 'другой счет'}",
        "amount": round(args.amount, 2),
        "totalAmount": round(args.amount, 2),
        "date": now_iso
    }

    mock_operations.insert(0, op_from)

    return {"status": "ok", "message": "Перевод успешно выполнен"}

@router.post(
    "/accounts/top-up",
    response_model=Operation,
    status_code=status.HTTP_201_CREATED,
)
async def top_up_account(dto: TopUpRequest):
    regular_account = next(
        (acc for acc in mock_accounts if acc.type == "regular"), None
    )

    if not regular_account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Обычный счёт (regular) для пополнения не найден.",
        )

    await asyncio.sleep(2)

    regular_account.balance += dto.amount

    timestamp_ms = int(time.time() * 1000)
    tx_id = f"tx_{timestamp_ms}"
    now_iso = (
        datetime.now(timezone.utc)
        .strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z"
    )

    operation = Operation(
        id=tx_id,
        accountId=regular_account.id,
        type="topUp",
        title="Пополнение счета",
        totalAmount=dto.amount,
        date=now_iso,
    )

    mock_operations.insert(0, operation.model_dump())

    return operation

@router.post(
    "/accounts/withdraw",
    response_model=WithdrawResponseDTO,
    status_code=status.HTTP_200_OK,
)
async def withdraw_account(dto: WithdrawRequestDTO):
    global withdrawal_history

    now = datetime.now(timezone.utc)
    now_ts = now.timestamp()

    cutoff = now_ts - 86400
    withdrawal_history = [t for t in withdrawal_history if t > cutoff]

    regular_account = next(
        (acc for acc in mock_accounts if acc.type == "regular"), None
    )

    if not regular_account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Обычный счёт для списания не найден.",
        )

    if regular_account.balance < dto.amount:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Недостаточно средств на счете.",
        )

    await asyncio.sleep(0.5)

    if dto.challenge_id:
        challenge = active_challenges.get(dto.challenge_id)

        if not challenge:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Сессия верификации истекла. Попробуйте снова.",
            )

        if challenge["amount"] != dto.amount or challenge["account_id"] != regular_account.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Данные запроса не совпадают с данными сессии.",
            )

        expected_code = MOCK_PIN if dto.auth_method == "pin" else MOCK_2FA

        if dto.code != expected_code:
            challenge["attempts_left"] -= 1
            attempts_left = challenge["attempts_left"]

            if attempts_left <= 0:
                del active_challenges[dto.challenge_id]
                return WithdrawResponseDTO(
                    status="REJECTED",
                    message="Вы три раза ввели неверный код. Операция отклонена.",
                )

            return WithdrawResponseDTO(
                status="INVALID_CODE",
                attempts_left=attempts_left,
                message=f"Неверный {'PIN-код' if dto.auth_method == 'pin' else 'код 2FA'}",
            )

        del active_challenges[dto.challenge_id]

    else:
        is_high_amount = dto.amount > 100000
        is_frequent = len(withdrawal_history) >= 3

        if is_high_amount or is_frequent:
            new_challenge_id = f"ch_{int(now_ts * 1000)}"
            active_challenges[new_challenge_id] = {
                "attempts_left": MAX_ATTEMPTS,
                "amount": dto.amount,
                "account_id": regular_account.id,
            }
            return WithdrawResponseDTO(
                status="REQUIRES_VERIFICATION",
                challenge_id=new_challenge_id,
                attempts_left=MAX_ATTEMPTS,
            )

    regular_account.balance -= dto.amount
    withdrawal_history.append(now_ts)

    tx_id = f"tx_w_{int(now_ts * 1000)}"
    now_iso = now.strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z"

    operation = {
        "id": tx_id,
        "accountId": regular_account.id,
        "type": "withdrawal",
        "title": "Вывод средств",
        "totalAmount": dto.amount,
        "date": now_iso,
    }

    mock_operations.insert(0, operation)

    return WithdrawResponseDTO(status="SUCCESS", operation=operation)
