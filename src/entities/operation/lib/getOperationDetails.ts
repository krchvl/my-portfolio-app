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
  icon: LucideIcon;
}

export default function getOperationDetails(type: OperationType): OperationDetails {
  switch (type) {
    case 'buy':
      return {
        label: 'Покупка',
        icon: ShoppingBag,
      };
    case 'sell':
      return {
        label: 'Продажа',
        icon: TrendingDown,
      };
    case 'topUp':
      return {
        label: 'Пополнение',
        icon: ArrowDownLeft,
      };
    case 'withdrawal':
      return {
        label: 'Вывод',
        icon: ArrowUpRight,
      };
    case 'dividend':
      return {
        label: 'Выплата дивидендов',
        icon: Coins,
      };
    default:
      return {
        label: 'Операция',
        icon: Coins,
      };
  }
}
