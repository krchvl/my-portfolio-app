import type { Dictionary } from '@/shared/lib/localization';
import type { NotificationCategory } from '../model/types';
import { type LucideIcon, DollarSign, Briefcase, TrendingUp, Settings } from 'lucide-react';

interface NotificationMeta {
  icon: LucideIcon;
  label: string;
}

export function getNotificationStyles(
  category: NotificationCategory,
  t: Dictionary,
): NotificationMeta {
  switch (category) {
    case 'finance':
      return {
        icon: DollarSign,
        label: t?.notifications.tabs.finance,
      };
    case 'portfolio':
      return {
        icon: Briefcase,
        label: t?.notifications.tabs.portfolio,
      };
    case 'market':
      return {
        icon: TrendingUp,
        label: t?.notifications.tabs.market,
      };
    case 'system':
      return {
        icon: Settings,
        label: t?.notifications.tabs.system,
      };
    default:
      return {
        icon: Settings,
        label: t?.notifications.tabs.system,
      };
  }
}
