import { type Operation } from '../model/types';
import getOperationDetails from '../lib/getOperationDetails';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/shared/ui/layout';
import { formatCurrency } from '@/shared/lib/format';
import formatDateRelative from '@/shared/lib/date';
import cn from '@/shared/lib/clsx';

export interface OperationTableProps {
  operations: Operation[];
}

export function OperationTable({ operations }: OperationTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="border-border/50 border-b">
          <TableHead className="h-auto pb-3 text-left">Тип</TableHead>
          <TableHead className="h-auto pb-3">Название</TableHead>
          <TableHead className="h-auto pb-3">Количество</TableHead>
          <TableHead className="h-auto pb-3">Цена</TableHead>
          <TableHead className="h-auto pb-3">Сумма</TableHead>
          <TableHead className="h-auto pb-3 pl-6">Время</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {operations.map(({ id, title, quantity, type, price, totalAmount, date }) => {
          const { label, colorClass, prefix, icon: Icon } = getOperationDetails(type);

          return (
            <TableRow key={id} className="border-border/30 border-b">
              <TableCell className="py-3.5 text-left align-middle">
                <div className="flex items-center gap-3.5">
                  <div className="bg-primary flex size-8 items-center justify-center rounded-full">
                    <Icon className="text-surface size-4" />
                  </div>
                  <span className="">{label}</span>
                </div>
              </TableCell>

              <TableCell className="py-3.5">{title}</TableCell>

              <TableCell className="py-3.5">{quantity ? `${quantity} шт.` : '—'}</TableCell>

              <TableCell className="py-3.5">{price ? formatCurrency(price) : '—'}</TableCell>

              <TableCell className={cn('py-3.5', colorClass)}>
                {prefix}
                {formatCurrency(totalAmount)}
              </TableCell>

              <TableCell className="py-3.5 pl-6">{formatDateRelative(date)}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
