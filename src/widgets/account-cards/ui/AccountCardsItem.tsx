import { TrendingUp, Wallet } from 'lucide-react';
import type { FinancialAccount } from '@/entities/account';
import { formatCurrency, formatPercent } from '@/shared/lib/format';
import { Card } from '@/shared/ui/layout';
import { Badge } from '@/shared/ui/data-display';
import cn from '@/shared/lib/clsx';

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
  const { title, balance, changePercent, type } = account;
  const isPositive = changePercent >= 0;

  const formattedBalance = formatCurrency(balance);
  const formattedChange = formatPercent(changePercent);

  return (
    <Card variant="raised" size="md" className="flex w-full items-start justify-between">
      <div className="flex flex-col gap-2">
        <span className="text-muted tracking-wide uppercase">{customTitle || title}</span>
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
          <span className="text-caption">за сегодня</span>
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
