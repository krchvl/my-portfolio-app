import cn from '@/shared/lib/clsx';
import { ErrorState, Skeleton } from '@/shared/ui/feedback';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/layout';
import { AssetAvatar } from '@/entities/asset';
import type { Operation } from '@/entities/operation/model/types';
import { useLang } from '@/shared/lib/localization';
import {
  ArrowDownLeft,
  ArrowUpDown,
  ArrowUpRight,
  Coins,
  ShoppingBag,
  TrendingDown,
  type LucideIcon,
} from 'lucide-react';
import { type OperationType } from '../model/types';
import { useGetAccountsQuery } from '@/entities/account';
import { useCurrency } from '@/shared/lib/currency';
import { useTimeZone } from '@/shared/lib/timezone';

export interface OperationTableProps {
  variant?: 'classic' | 'extended';
  operations: Operation[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

interface OperationDetails {
  title?: string;
  description: string;
  icon: LucideIcon;
}

export function OperationTable({
  variant = 'classic',
  operations = [],
  isLoading,
  error,
  onRetry,
}: OperationTableProps) {
  const isExtended = variant === 'extended';
  const totalColumns = isExtended ? 7 : 5;

  const { t } = useLang();

  const { formatDateRelative } = useTimeZone();

  const { format } = useCurrency();

  const errorMessage = error ?? t.shared.unknownError;

  const {
    data: accounts,
    error: accountsError,
    isLoading: accountsIsLoading,
  } = useGetAccountsQuery();

  const accountsErrorMessage = error ?? t.shared.unknownError;

  if (isLoading || accountsIsLoading) {
    return (
      <Table>
        <TableHeader>
          <TableRow className="border-border/50 text-foreground-secondary border-b">
            {isExtended && (
              <TableHead className="h-auto pb-3 text-left font-medium">
                {t.operations.table.id}
              </TableHead>
            )}
            {isExtended && (
              <TableHead className="h-auto pb-3 text-left font-medium">
                {t.operations.table.account}
              </TableHead>
            )}
            <TableHead className="h-auto pb-3 text-left font-medium">
              {t.operations.table.time}
            </TableHead>
            <TableHead className="h-auto pb-3 text-left font-medium">
              {t.operations.table.name}
            </TableHead>
            <TableHead className="h-auto pb-3 font-medium">{t.operations.table.quantity}</TableHead>
            <TableHead className="h-auto pb-3 font-medium">{t.operations.table.price}</TableHead>
            <TableHead className="h-auto pb-3 font-medium">{t.operations.table.total}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }).map((_, rowIndex) => (
            <TableRow key={rowIndex} className="border-border/30 border-b">
              {Array.from({ length: totalColumns }).map((_, colIndex) => (
                <TableCell key={colIndex} className="py-3.5">
                  <Skeleton className="h-4 w-full max-w-25" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  if (error || accountsError) {
    return (
      <div className="flex items-center justify-center p-6">
        <ErrorState description={errorMessage || accountsErrorMessage} onRetry={onRetry} />
      </div>
    );
  }

  function getOperationDetails(type: OperationType): OperationDetails {
    switch (type) {
      case 'buy':
        return {
          description: t.operations.filters.type.buy,
          icon: ShoppingBag,
        };
      case 'sell':
        return {
          description: t.operations.filters.type.sell,
          icon: TrendingDown,
        };
      case 'topUp':
        return {
          title: t.operations.table.types.deposit,
          description: t.operations.filters.type.deposit,
          icon: ArrowDownLeft,
        };
      case 'withdrawal':
        return {
          title: t.operations.table.types.withdraw,
          description: t.operations.filters.type.withdraw,
          icon: ArrowUpRight,
        };
      case 'dividend':
        return {
          description: t.operations.filters.type.dividends,
          icon: Coins,
        };
      case 'transfer':
        return {
          title: t.operations.table.types.transfer,
          description: t.operations.filters.type.transfer,
          icon: ArrowUpDown,
        };
    }
  }

  const getAccountName = (accountId: string) => {
    const findResult = accounts?.find((account) => account.id === accountId);

    return findResult?.type === 'investment'
      ? t.dashboard.investmentAccount
      : t.dashboard.regularAccount;
  };

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-border/50 text-foreground-secondary border-b">
          {isExtended && (
            <TableHead className="h-auto pb-3 text-left font-medium">
              {t.operations.table.id}
            </TableHead>
          )}
          {isExtended && (
            <TableHead className="h-auto pb-3 text-left font-medium">
              {t.operations.table.account}
            </TableHead>
          )}
          <TableHead className="h-auto pb-3 text-left font-medium">
            {t.operations.table.time}
          </TableHead>
          <TableHead className="h-auto pb-3 text-left font-medium">
            {t.operations.table.name}
          </TableHead>
          <TableHead className="h-auto pb-3 font-medium">{t.operations.table.quantity}</TableHead>
          <TableHead className="h-auto pb-3 font-medium">{t.operations.table.price}</TableHead>
          <TableHead className="h-auto pb-3 font-medium">{t.operations.table.total}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="text-sm">
        {operations.map(
          ({
            id,
            accountId,
            title,
            quantity,
            type,
            price,
            totalAmount,
            date,
            iconUrl,
            invertOnDark,
            categoryAsset,
          }) => {
            const { title: secondaryTtile, description, icon: Icon } = getOperationDetails(type);
            const isPositive = type === 'sell' || type === 'dividend' || type === 'topUp';

            return (
              <TableRow
                key={id}
                className="border-border/30 hover:bg-surface-secondary/40 border-b transition-colors"
              >
                {isExtended && <TableCell className="text-body py-3.5 text-left">{id}</TableCell>}

                {isExtended && (
                  <TableCell className="text-body py-3.5 text-left font-medium">
                    {getAccountName(accountId) || '—'}
                  </TableCell>
                )}

                <TableCell className="text-body py-3.5 text-left font-medium">
                  {formatDateRelative(date)}
                </TableCell>

                <TableCell className="py-3.5 text-left align-middle">
                  <div className="flex items-center gap-3.5">
                    <div className="relative">
                      <div className="bg-primary flex size-8 shrink-0 items-center justify-center rounded-full">
                        <Icon className="text-surface size-4" />
                        {categoryAsset && iconUrl && (
                          <AssetAvatar
                            className="absolute size-7 translate-1/2 border-none"
                            size="sm"
                            src={iconUrl}
                            alt={title}
                            name={title}
                            category={categoryAsset}
                            invertOnDark={invertOnDark}
                          />
                        )}
                      </div>
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="text-body truncate font-semibold">
                        {secondaryTtile ? secondaryTtile : title}
                      </span>
                      <span className="text-md text-foreground-secondary">{description}</span>
                    </div>
                  </div>
                </TableCell>

                <TableCell className="text-body py-3.5 font-medium">
                  {quantity ? `${quantity} ${t.shared.units}` : '—'}
                </TableCell>

                <TableCell className="text-body py-3.5 font-medium">
                  {price ? format(price, { showSign: false, decimals: 2 }) : '—'}
                </TableCell>

                <TableCell
                  className={cn(
                    'text-danger text-body py-3.5 font-semibold',
                    isPositive && 'text-success',
                  )}
                >
                  {isPositive ? '+' : '-'}
                  {format(totalAmount, { showSign: false, decimals: 2 })}
                </TableCell>
              </TableRow>
            );
          },
        )}
      </TableBody>
    </Table>
  );
}
