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
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useGetUserProfileQuery } from '@/entities/user';
import { Skeleton, ErrorState } from '@/shared/ui/feedback';
import { Card } from '@/shared/ui/layout';
import isCustomError from '@/shared/lib/api';
import { userImage, logo } from '@/shared/assets/images';
import cn from '@/shared/lib/clsx';

const menuItems = [
  { id: 'dashboard', label: 'Дашборд', path: '/', icon: LayoutDashboard },
  { id: 'portfolio', label: 'Портфель', path: '/portfolio', icon: Briefcase },
  { id: 'markets', label: 'Рынки', path: '/markets', icon: TrendingUp },
  { id: 'analytics', label: 'Аналитика', path: '/analytics', icon: BarChart3 },
  { id: 'operations', label: 'Операции', path: '/operations', icon: CircleDollarSign },
  { id: 'calendar', label: 'Календарь', path: '/calendar', icon: Calendar },
  { id: 'notifications', label: 'Уведомления', path: '/notifications', icon: Bell },
  { id: 'settings', label: 'Настройки', path: '/settings', icon: Settings },
];

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { data: user, isLoading, error, refetch } = useGetUserProfileQuery();
  const location = useLocation();

  const errorMessage = isCustomError(error) ? error.error : 'Ошибка профиля';

  return (
    <Card
      variant="default"
      size="none"
      className={cn(
        'border-border relative flex h-screen flex-col justify-between rounded-none border-y-0 border-r border-l-0 p-6 transition-all duration-300 ease-in-out select-none',
        isCollapsed ? 'w-20 px-4' : 'w-64 px-6',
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
        <div
          className={cn('flex items-center gap-2', isCollapsed ? 'justify-center px-0' : 'px-2')}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
            <img src={logo} alt="logo" className="h-full w-full object-contain" />
          </div>
          <div
            className={cn(
              'grid transition-all duration-300 ease-in-out',
              isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100',
            )}
          >
            <span className="text-foreground text-h2 block truncate font-bold capitalize">
              Мой Портфель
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
                  'rounded-ui hover:bg-surface-secondary/70 hover:text-foreground text-body flex items-center transition-colors',
                  isCollapsed ? 'mx-auto h-10 w-10 justify-center p-2.5' : 'gap-3 px-3 py-2.5',
                  {
                    'bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary font-semibold hover:font-semibold':
                      isActive,
                  },
                )}
              >
                <Icon className="h-5 w-5 shrink-0" strokeWidth={isActive ? 2 : 1.75} />
                <div
                  className={cn(
                    'grid transition-all duration-200 ease-in-out',
                    isCollapsed ? 'invisible w-0 opacity-0' : 'visible w-auto opacity-100',
                  )}
                >
                  <span className="block truncate">{label}</span>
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
          <div
            className={cn('flex items-center gap-3', isCollapsed ? 'justify-center px-0' : 'px-2')}
          >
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
              'hover:bg-surface-secondary/70 rounded-ui flex min-w-0 items-center transition-colors',
              isCollapsed ? 'mx-auto h-10 w-10 justify-center p-0' : 'gap-3 px-2 py-1.5',
            )}
          >
            <img
              src={user?.avatarUrl || userImage}
              alt={user?.name}
              className="border-border h-10 w-10 shrink-0 rounded-full border object-cover"
            />
            <div
              className={cn(
                'flex min-w-0 flex-col transition-all duration-200 ease-in-out',
                isCollapsed ? 'invisible w-0 opacity-0' : 'visible w-auto opacity-100',
              )}
            >
              <span className="text-body block truncate font-bold">{user?.name || 'Гость'}</span>
              <span className="text-caption text-muted block truncate">Профиль</span>
            </div>
          </Link>
        )}
      </div>
    </Card>
  );
}
