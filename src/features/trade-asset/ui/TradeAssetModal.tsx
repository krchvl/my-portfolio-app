import { useState } from 'react';
import cn from '@/shared/lib/clsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/ui/overlays';
import { Button } from '@/shared/ui/controls';
import { Spinner } from '@/shared/ui/feedback';
import { Tabs, TabsList, TabsTrigger } from '@/shared/ui/layout';
import {
  useTradeAssetMutation,
  TRADING_COMMISSION_RATE,
  AssetAvatar,
  type AssetDetails,
} from '@/entities/asset';
import { useGetAccountsQuery } from '@/entities/account';
import isCustomError from '@/shared/lib/api';
import { formatCurrency, formatPercent } from '@/shared/lib/format';
import { useNotify } from '@/entities/notification';

interface TradeAssetModalProps {
  asset: AssetDetails;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialType?: 'buy' | 'sell';
}

export const TradeAssetModal = ({
  asset,
  open,
  onOpenChange,
  initialType = 'buy',
}: TradeAssetModalProps) => {
  if (!asset) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-6">
        {open && (
          <TradeAssetForm
            key={`${asset.id}-${initialType}`}
            asset={asset}
            onClose={() => onOpenChange(false)}
            initialType={initialType}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

interface TradeAssetFormProps {
  asset: AssetDetails;
  onClose: () => void;
  initialType: 'buy' | 'sell';
}

const TradeAssetForm = ({ asset, onClose, initialType }: TradeAssetFormProps) => {
  const { notify, notifyError } = useNotify();

  const { data: accounts, isLoading: isAccountLoading, isSuccess } = useGetAccountsQuery();
  const [tradeAsset, { isLoading: isTrading }] = useTradeAssetMutation();

  const [tradeType, setTradeType] = useState<'buy' | 'sell'>(initialType);
  const [quantityStr, setQuantityStr] = useState('1');
  const [error, setError] = useState<string | null>(null);

  const account = accounts?.[0];
  const accountBalance = account?.balance ?? 0;
  const currentPrice = asset.currentPrice;
  const isPositive = asset.changeAbsolute >= 0;

  const handleQuantityChange = (val: string) => {
    setQuantityStr(val);
    setError(null);
  };

  const handlePercentClick = (percent: number) => {
    setError(null);
    if (tradeType === 'buy') {
      const targetFunds = accountBalance * percent;
      const maxQuantity = Math.floor(targetFunds / (currentPrice * (1 + TRADING_COMMISSION_RATE)));
      setQuantityStr(String(Math.max(0, maxQuantity)));
    } else {
      const ownedAmount = asset.myPosition?.amount || 0;
      setQuantityStr(String(Math.floor(ownedAmount * percent)));
    }
  };

  const quantity = parseInt(quantityStr, 10) || 0;
  const rawCost = quantity * currentPrice;
  const commission = Number((rawCost * TRADING_COMMISSION_RATE).toFixed(2));
  const totalCostWithCommission = tradeType === 'buy' ? rawCost + commission : rawCost - commission;

  let validationError: string | null = null;
  if (quantity <= 0) {
    validationError = 'Введите количество больше 0';
  } else if (isSuccess && tradeType === 'buy' && rawCost + commission > accountBalance) {
    validationError = 'Недостаточно средств на инвестиционном счете';
  } else if (tradeType === 'sell' && (!asset.myPosition || asset.myPosition.amount < quantity)) {
    validationError = 'Недостаточно активов для продажи';
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validationError || isAccountLoading) return;
    setError(null);

    try {
      notify({
        title: `Активы ${asset.name} ${tradeType === 'buy' ? 'куплены' : 'проданы'}`,
        description: `Сделка на сумму ${formatCurrency(totalCostWithCommission)}`,
        category: 'portfolio',
        assetId: asset.id,
      });
      await tradeAsset({
        assetId: asset.id,
        quantity,
        type: tradeType,
      }).unwrap();
      onClose();
    } catch (err: unknown) {
      notifyError('Ошибка покупки', 'Недостаточно средств на балансе или сервер недоступен');
      const errorMessage = isCustomError(err) ? err.error : 'Произошла непредвиденная ошибка';
      setError(errorMessage);
    }
  };

  return (
    <>
      <DialogHeader className="border-border flex flex-col gap-6 border-b pb-4">
        <DialogTitle className="text-foreground text-2xl font-semibold">
          {tradeType === 'buy' ? 'Покупка актива' : 'Продажа актива'}
        </DialogTitle>

        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-3">
            <AssetAvatar
              src={asset.iconUrl}
              name={asset.name}
              category={asset.category}
              invertOnDark={asset.invertOnDark}
              size="lg"
              className="h-10 w-10 rounded-xl"
            />
            <div className="flex flex-col gap-0.5">
              <div className="text-foreground w-fit leading-tight font-bold">{asset.name}</div>
              <div className="text-caption text-foreground-muted flex items-center gap-1.5 font-medium uppercase">
                <span>{asset.ticker}</span>
                <span>•</span>
                <span>NASDAQ</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-0.5">
            <div className="text-foreground text-xl font-bold tracking-tight">
              {formatCurrency(currentPrice, false, 2)}
            </div>
            <div
              className={cn(
                'text-caption font-medium',
                isPositive ? 'text-success' : 'text-danger',
              )}
            >
              {formatPercent(asset.changePercent, true, 2)} (
              {formatCurrency(asset.changeAbsolute, false, 2)}){' '}
              <span className="text-foreground-secondary text-caption">за сегодня</span>
            </div>
          </div>
        </div>
      </DialogHeader>

      <Tabs
        value={tradeType}
        onValueChange={(val) => {
          setTradeType(val as 'buy' | 'sell');
          setError(null);
        }}
        className="mt-5"
      >
        <TabsList label="Тип операции" className="grid w-full grid-cols-2 p-1">
          <TabsTrigger value="buy" className="justify-center py-2 text-sm">
            Покупка
          </TabsTrigger>
          <TabsTrigger value="sell" className="justify-center py-2 text-sm">
            Продажа
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="quantity"
            className="text-caption text-foreground-secondary font-medium tracking-wider uppercase"
          >
            Количество
          </label>
          <div className="relative flex items-center">
            <input
              id="quantity"
              type="number"
              min="1"
              step="1"
              value={quantityStr}
              onChange={(e) => handleQuantityChange(e.target.value)}
              className="bg-surface border-border rounded-ui-sm focus:border-primary focus:ring-ring w-full border px-3 py-2 pr-10 text-base transition-colors outline-none focus:ring-2"
              disabled={isTrading}
            />
            <span className="text-caption text-foreground-muted absolute right-3">шт.</span>
          </div>
          <div className="text-caption text-foreground-muted flex justify-between px-0.5">
            {tradeType === 'buy' ? (
              <span>В портфеле: {asset.myPosition?.amount || 0} шт.</span>
            ) : (
              <span>В портфеле: {asset.myPosition?.amount || 0} шт.</span>
            )}
            <span className="text-caption text-foreground-muted">
              Комиссия ≈ {formatCurrency(commission, false, 2)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[0.25, 0.5, 0.75, 1.0].map((pct) => (
            <Button
              key={pct}
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => handlePercentClick(pct)}
              disabled={isTrading}
              className="w-full text-xs font-medium"
            >
              {pct * 100}%
            </Button>
          ))}
        </div>

        <div className="bg-surface-secondary border-border rounded-ui mt-2 grid grid-cols-3 border p-3.5 text-center text-xs">
          <div className="flex flex-col gap-1">
            <span className="text-foreground-muted">Стоимость ордера</span>
            <span className="text-foreground font-semibold">
              {formatCurrency(rawCost, false, 2)}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-foreground-muted">Итого</span>
            <span className="text-foreground font-semibold">
              {formatCurrency(totalCostWithCommission, false, 2)}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-foreground-muted">
              {tradeType === 'buy' ? 'Доступно средств' : 'Доступно для продажи'}
            </span>
            <span className="text-foreground font-semibold">
              {tradeType === 'buy' ? (
                isAccountLoading ? (
                  <Spinner size="sm" className="mx-auto" />
                ) : (
                  formatCurrency(accountBalance, false, 2)
                )
              ) : (
                <span>
                  {currentPrice > 0
                    ? Math.floor(accountBalance / (currentPrice * (1 + TRADING_COMMISSION_RATE)))
                    : 0}{' '}
                  шт.
                </span>
              )}
            </span>
          </div>
        </div>

        {(validationError || error) && (
          <div className="bg-status-danger-muted rounded-ui-sm mt-1 px-3 py-2 text-sm font-medium">
            {validationError || error}
          </div>
        )}

        <div className="mt-4 flex flex-col gap-2">
          <Button
            type="submit"
            variant={tradeType === 'buy' ? 'primary' : 'danger'}
            size="lg"
            isLoading={isTrading}
            disabled={!!validationError || isAccountLoading}
            className="w-full font-semibold"
          >
            {tradeType === 'buy' ? 'Купить' : 'Продать'}
          </Button>
          <Button
            type="button"
            variant="transparent"
            size="lg"
            onClick={onClose}
            disabled={isTrading}
            className="text-foreground-secondary hover:text-foreground w-full"
          >
            Отмена
          </Button>
        </div>
      </form>
    </>
  );
};
