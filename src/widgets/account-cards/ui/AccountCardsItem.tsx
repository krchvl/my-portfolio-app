import { TrendingUp, Wallet } from 'lucide-react';
import type { AccountType, FinancialAccount } from '@/entities/account';
import { formatPercent } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/data-display';
import cn from '@/shared/lib/clsx';
import { useCurrency } from '@/shared/lib/currency';
import { useLang } from '@/shared/lib/localization';
import { Card } from '@/shared/ui/layout';
import { Button } from '@/shared/ui/controls';

export interface AccountCardsItemProps {
  account: FinancialAccount;
  title?: string;
  showIcon?: boolean;
  onTransferClick: () => void;
  onTopUpClick: () => void;
  onWithdrawalClick: () => void;
}

export function AccountCardsItem({
  account,
  title: customTitle,
  showIcon = true,
  onTransferClick,
  onTopUpClick,
  onWithdrawalClick,
}: AccountCardsItemProps) {
  const { t } = useLang();
  const { format } = useCurrency();
  const { balance, changePercent, type } = account;
  const isPositive = changePercent >= 0;

  const formattedBalance = format(balance);
  const formattedChange = formatPercent(changePercent);

  const getAccountCardTitle = (type: AccountType) => {
    switch (type) {
      case 'investment':
        return t.dashboard.investmentAccount;
      case 'regular':
        return t.dashboard.regularAccount;
    }
  };

  return (
    <Card
      data-testid={`account-card-${account.id}`}
      variant="raised"
      size="md"
      className="relative flex w-full items-start justify-between"
    >
      <div className="flex h-full w-full flex-col gap-2">
        <span className="text-muted tracking-wide uppercase">
          {customTitle || getAccountCardTitle(type)}
        </span>
        <span className="text-display-numeric">{formattedBalance}</span>

        <div className="mt-1 flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <Badge variant={isPositive ? 'success' : 'danger'} size="md">
              <span className="flex items-center gap-1">
                {isPositive ? (
                  <TrendingUp className="size-4" />
                ) : (
                  <TrendingUp className="size-4 rotate-180" />
                )}
                {formattedChange}
              </span>
            </Badge>
            <span className="text-caption">{t.shared.today}</span>
          </div>
          <div className="flex items-center">
            {type === 'investment' && (
              <Button variant="secondary" onClick={onTransferClick}>
                {t.portfolio.transferModal.title}
              </Button>
            )}
            {type === 'regular' && (
              <div className="flex gap-3">
                <Button variant="secondary" onClick={onWithdrawalClick}>
                  {t.portfolio.withdrawModal.title}
                </Button>
                <Button variant="secondary" onClick={onTopUpClick}>
                  {t.portfolio.topUpModal.title}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showIcon && (
        <div
          className={cn(
            'rounded-ui absolute right-5 flex size-15 shrink-0 items-center justify-center transition-colors',
            type === 'investment'
              ? 'bg-primary text-surface'
              : 'bg-surface-secondary text-foreground-secondary',
          )}
        >
          {type === 'investment' ? (
            <TrendingUp className="size-9" />
          ) : (
            <Wallet className="size-9" />
          )}
        </div>
      )}
    </Card>
  );
}
