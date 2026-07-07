import type { NotificationCategory } from '../model/types';
import { type LucideIcon, DollarSign, Briefcase, TrendingUp, Settings } from 'lucide-react';

interface NotificationMeta {
  icon: LucideIcon;
  bgClass: string;
  iconClass: string;
  label: string;
}

export function getNotificationStyles(category: NotificationCategory): NotificationMeta {
  switch (category) {
    case 'finance':
      return {
        icon: DollarSign,
        bgClass: 'bg-emerald-50 dark:bg-emerald-950/30',
        iconClass: 'text-emerald-500 dark:text-emerald-400',
        label: 'Финансы',
      };
    case 'portfolio':
      return {
        icon: Briefcase,
        bgClass: 'bg-blue-50 dark:bg-blue-950/30',
        iconClass: 'text-blue-500 dark:text-blue-400',
        label: 'Портфель',
      };
    case 'market':
      return {
        icon: TrendingUp,
        bgClass: 'bg-amber-50 dark:bg-amber-950/30',
        iconClass: 'text-amber-500 dark:text-amber-400',
        label: 'Рынок',
      };
    case 'system':
      return {
        icon: Settings,
        bgClass: 'bg-slate-50 dark:bg-slate-950/30',
        iconClass: 'text-slate-500 dark:text-slate-400',
        label: 'Система',
      };
  }
}
