import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  TrendingUp,
  BarChart3,
  CircleDollarSign,
  Calendar,
  Bell,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useGetUserProfileQuery } from '@/entities/user';
import { Skeleton, ErrorState } from '@/shared/ui/feedback';
import { Card } from '@/shared/ui/layout';
import isCustomError from '@/shared/lib/api';
import { userImage, logo } from '@/shared/assets/images';
import cn from '@/shared/lib/clsx';
import { useLang } from '@/shared/lib/localization';

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { data: user, isLoading, error, refetch } = useGetUserProfileQuery();
  const location = useLocation();

  const { t } = useLang();

  const menuItems = [
    { id: 'dashboard', label: t.sidebar.dashboard, path: '/', icon: LayoutDashboard },
    { id: 'portfolio', label: t.sidebar.portfolio, path: '/portfolio', icon: Briefcase },
    { id: 'markets', label: t.sidebar.markets, path: '/markets', icon: TrendingUp },
    { id: 'analytics', label: t.sidebar.analytics, path: '/analytics', icon: BarChart3 },
    { id: 'operations', label: t.sidebar.operations, path: '/operations', icon: CircleDollarSign },
    { id: 'calendar', label: t.sidebar.calendar, path: '/calendar', icon: Calendar },
    { id: 'notifications', label: t.sidebar.notifications, path: '/notifications', icon: Bell },
  ];

  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  return (
    <Card
      variant="default"
      size="none"
      className={cn(
        'border-border relative flex h-screen flex-col justify-between rounded-none border-y-0 border-r border-l-0 p-5 transition-[width] duration-300 ease-in-out will-change-[width] select-none',
        isCollapsed ? 'w-20' : 'w-64',
      )}
    >
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        aria-label={isCollapsed ? 'Развернуть панель' : 'Свернуть панель'}
        className="border-border bg-surface hover:bg-surface-secondary text-foreground absolute top-7 -right-3 z-50 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border shadow-sm transition-colors"
      >
        {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>

      <div className="flex flex-col gap-8">
        <div className={cn('flex items-center gap-3 px-1', isCollapsed && 'justify-center px-0')}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
            <img src={logo} alt="logo" className="h-full w-full object-contain" />
          </div>
          <div
            className={cn(
              'min-w-0 transition-opacity duration-200',
              isCollapsed ? 'pointer-events-none absolute opacity-0' : 'opacity-100',
            )}
          >
            <span className="text-foreground text-h2 block truncate font-bold whitespace-nowrap capitalize">
              {t.sidebar.logo}
            </span>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          {menuItems.map(({ id, path, icon, label }) => {
            const Icon = icon;
            const isActive = location.pathname === path;

            return (
              <Link
                key={id}
                to={path}
                title={isCollapsed ? label : undefined}
                className={cn(
                  'rounded-ui hover:bg-surface-secondary/70 hover:text-foreground text-body flex h-11 items-center px-3 transition-colors',
                  isCollapsed ? 'mx-auto w-11 justify-center px-0' : 'w-full gap-3',
                  {
                    'bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary font-semibold':
                      isActive,
                  },
                )}
              >
                <Icon className="h-5 w-5 shrink-0" strokeWidth={isActive ? 2 : 1.75} />
                <div
                  className={cn(
                    'min-w-0 transition-opacity duration-200',
                    isCollapsed ? 'pointer-events-none absolute opacity-0' : 'opacity-100',
                  )}
                >
                  <span className="block truncate whitespace-nowrap">{label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-border border-t pt-4">
        {error ? (
          !isCollapsed ? (
            <ErrorState
              title=""
              description={errorMessage}
              retryText="Обновить"
              onRetry={refetch}
              className="flex-row gap-2 p-0 text-xs"
            />
          ) : (
            <button
              onClick={refetch}
              title={errorMessage}
              className="text-danger mx-auto flex h-10 w-10 cursor-pointer items-center justify-center text-xs font-semibold underline"
            >
              Err
            </button>
          )
        ) : isLoading ? (
          <div className={cn('flex items-center gap-3 px-1', isCollapsed && 'justify-center px-0')}>
            <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
            {!isCollapsed && (
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            )}
          </div>
        ) : (
          <Link
            to="/settings"
            title={isCollapsed ? user?.name || 'Гость' : undefined}
            className={cn(
              'hover:bg-surface-secondary/70 rounded-ui flex h-12 min-w-0 items-center px-2 transition-colors',
              isCollapsed ? 'mx-auto w-12 justify-center px-0' : 'w-full gap-3',
            )}
          >
            <img
              src={user?.avatarUrl || userImage}
              alt={user?.name}
              className="border-border h-10 w-10 shrink-0 rounded-full border object-cover"
            />
            <div
              className={cn(
                'flex min-w-0 flex-col transition-opacity duration-200',
                isCollapsed ? 'pointer-events-none absolute opacity-0' : 'opacity-100',
              )}
            >
              <span className="text-body block truncate font-bold whitespace-nowrap">
                {user?.name || t.sidebar.guest}
              </span>
              <span className="text-caption text-muted block truncate whitespace-nowrap">
                {t.sidebar.profile}
              </span>
            </div>
          </Link>
        )}
      </div>
    </Card>
  );
}
