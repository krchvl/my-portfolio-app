import {
  ArrowDownLeft,
  ArrowUpRight,
  Coins,
  ShoppingBag,
  TrendingDown,
  type LucideIcon,
} from 'lucide-react';
import { type OperationType } from '../model/types';

interface OperationDetails {
  label: string;
  colorClass: string;
  prefix?: string;
  icon: LucideIcon;
}

export default function getOperationDetails(type: OperationType): OperationDetails {
  switch (type) {
    case 'buy':
      return {
        label: 'Покупка',
        colorClass: 'text-foreground font-semibold',
        icon: ShoppingBag,
      };
    case 'sell':
      return {
        label: 'Продажа',
        colorClass: 'text-foreground font-semibold',
        icon: TrendingDown,
      };
    case 'topUp':
      return {
        label: 'Пополнение',
        colorClass: 'text-success font-semibold',
        prefix: '+',
        icon: ArrowDownLeft,
      };
    case 'withdrawal':
      return {
        label: 'Вывод',
        colorClass: 'text-danger font-semibold',
        prefix: '-',
        icon: ArrowUpRight,
      };
    case 'dividend':
      return {
        label: 'Выплата',
        colorClass: 'text-success font-semibold',
        prefix: '+',
        icon: Coins,
      };
    default:
      return {
        label: 'Операция',
        colorClass: 'text-foreground',
        icon: Coins,
      };
  }
}
