import cn from '@/shared/lib/clsx';
import { formatCurrency } from '@/shared/lib/format';
import formatDateRelative from '@/shared/lib/date';
import { ErrorState, Skeleton } from '@/shared/ui/feedback';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/layout';
import { AssetAvatar } from '@/entities/asset';
import getOperationDetails from '../lib/getOperationDetails';
import type { Operation } from '@/entities/operation/model/types';

export interface OperationTableProps {
  variant?: 'classic' | 'extended';
  operations: Operation[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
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

  if (isLoading) {
    return (
      <Table>
        <TableHeader>
          <TableRow className="border-border/50 text-foreground-secondary border-b">
            {isExtended && (
              <TableHead className="h-auto pb-3 text-left font-medium">ID операции</TableHead>
            )}
            {isExtended && (
              <TableHead className="h-auto pb-3 text-left font-medium">Счёт</TableHead>
            )}
            <TableHead className="h-auto pb-3 text-left font-medium">Время</TableHead>
            <TableHead className="h-auto pb-3 text-left font-medium">Название</TableHead>
            <TableHead className="h-auto pb-3 font-medium">Количество</TableHead>
            <TableHead className="h-auto pb-3 font-medium">Цена</TableHead>
            <TableHead className="h-auto pb-3 font-medium">Итого</TableHead>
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

  if (error) {
    return (
      <div className="flex items-center justify-center p-6">
        <ErrorState description={error} onRetry={onRetry} />
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-border/50 text-foreground-secondary border-b">
          {isExtended && (
            <TableHead className="h-auto pb-3 text-left font-medium">ID операции</TableHead>
          )}
          {isExtended && <TableHead className="h-auto pb-3 text-left font-medium">Счёт</TableHead>}
          <TableHead className="h-auto pb-3 text-left font-medium">Время</TableHead>
          <TableHead className="h-auto pb-3 text-left font-medium">Название</TableHead>
          <TableHead className="h-auto pb-3 font-medium">Количество</TableHead>
          <TableHead className="h-auto pb-3 font-medium">Цена</TableHead>
          <TableHead className="h-auto pb-3 font-medium">Итого</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="text-sm">
        {operations.map(
          ({
            id,
            title,
            accountTitle,
            quantity,
            type,
            price,
            totalAmount,
            date,
            iconUrl,
            invertOnDark,
            categoryAsset,
          }) => {
            const { label, icon: Icon } = getOperationDetails(type);
            const isPositive = type === 'sell' || type === 'dividend' || type === 'topUp';

            return (
              <TableRow
                key={id}
                className="border-border/30 hover:bg-surface-secondary/40 border-b transition-colors"
              >
                {isExtended && <TableCell className="text-body py-3.5 text-left">{id}</TableCell>}

                {isExtended && (
                  <TableCell className="text-body py-3.5 text-left font-medium">
                    {accountTitle || '—'}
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
                      <span className="text-body truncate font-semibold">{title}</span>
                      <span className="text-md text-foreground-secondary">{label}</span>
                    </div>
                  </div>
                </TableCell>

                <TableCell className="text-body py-3.5 font-medium">
                  {quantity ? `${quantity} шт.` : '—'}
                </TableCell>

                <TableCell className="text-body py-3.5 font-medium">
                  {price ? formatCurrency(price, false, 2) : '—'}
                </TableCell>

                <TableCell
                  className={cn(
                    'text-danger text-body py-3.5 font-semibold',
                    isPositive && 'text-success',
                  )}
                >
                  {isPositive ? '+' : '-'}
                  {formatCurrency(totalAmount, false, 2)}
                </TableCell>
              </TableRow>
            );
          },
        )}
      </TableBody>
    </Table>
  );
}
