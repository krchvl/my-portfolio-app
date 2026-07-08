import type { NotificationCategory } from '../model/types';
import { type LucideIcon, DollarSign, Briefcase, TrendingUp, Settings } from 'lucide-react';

interface NotificationMeta {
  icon: LucideIcon;
  label: string;
}

export function getNotificationStyles(category: NotificationCategory): NotificationMeta {
  switch (category) {
    case 'finance':
      return {
        icon: DollarSign,
        label: 'Финансы',
      };
    case 'portfolio':
      return {
        icon: Briefcase,
        label: 'Портфель',
      };
    case 'market':
      return {
        icon: TrendingUp,
        label: 'Рынок',
      };
    case 'system':
      return {
        icon: Settings,
        label: 'Система',
      };
    default:
      return {
        icon: Settings,
        label: 'Система',
      };
  }
}
