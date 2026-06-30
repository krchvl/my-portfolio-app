import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  TrendingUp,
  CircleDollarSign,
  MoreHorizontal,
} from 'lucide-react';
import cn from '@/shared/lib/clsx';

const navigationItems = [
  { id: 'dashboard', label: 'Дашборд', path: '/', icon: LayoutDashboard },
  { id: 'portfolio', label: 'Портфель', path: '/portfolio', icon: Briefcase },
  { id: 'markets', label: 'Рынки', path: '/markets', icon: TrendingUp },
  { id: 'operations', label: 'Операции', path: '/operations', icon: CircleDollarSign },
  { id: 'more', label: 'Еще', path: '/settings', icon: MoreHorizontal },
];

export default function MobileSidebar() {
  const location = useLocation();

  return (
    <nav className="border-border bg-surface pb-safe flex h-16 w-full items-center justify-around border-t px-2 shadow-lg">
      {navigationItems.map(({ id, path, label, icon: Icon }) => {
        const isActive = location.pathname === path;

        return (
          <Link
            key={id}
            to={path}
            className={cn(
              'text-caption flex h-full flex-1 flex-col items-center justify-center gap-1 text-center transition-colors',
              isActive ? 'text-primary font-medium' : 'text-foreground-muted hover:text-foreground',
            )}
          >
            <Icon className="h-5 w-5 shrink-0" strokeWidth={isActive ? 2 : 1.75} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
