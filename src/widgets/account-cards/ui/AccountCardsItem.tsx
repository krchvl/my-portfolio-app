import { TrendingUp, Wallet } from 'lucide-react';
import type { AccountType, FinancialAccount } from '@/entities/account';
import { formatPercent } from '@/shared/lib/format';
import { Card } from '@/shared/ui/layout';
import { Badge } from '@/shared/ui/data-display';
import cn from '@/shared/lib/clsx';
import { useLang } from '@/shared/lib/localization';
import { useCurrency } from '@/shared/lib/currency';

export interface AccountCardsItemProps {
  account: FinancialAccount;
  title?: string;
  showIcon?: boolean;
}

export function AccountCardsItem({
  account,
  title: customTitle,
  showIcon = true,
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
    <Card variant="raised" size="md" className="flex w-full items-start justify-between">
      <div className="flex flex-col gap-2">
        <span className="text-muted tracking-wide uppercase">
          {customTitle || getAccountCardTitle(type)}
        </span>
        <span className="text-display-numeric">{formattedBalance}</span>

        <div className="mt-1 flex items-center gap-1.5">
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
      </div>

      {showIcon && (
        <div
          className={cn(
            'rounded-ui flex size-15 shrink-0 items-center justify-center transition-colors',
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
