import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  TrendingUp,
  BarChart3,
  CircleDollarSign,
  Calendar,
  Bell,
  MoreHorizontal,
} from 'lucide-react';
import { useGetUserProfileQuery } from '@/entities/user';
import { Skeleton, ErrorState } from '@/shared/ui/feedback';
import { Dialog, DialogContent, DialogTrigger, DialogClose } from '@/shared/ui/overlays';
import isCustomError from '@/shared/lib/api';
import { userImage } from '@/shared/assets/images';
import cn from '@/shared/lib/clsx';
import { useLang } from '@/shared/lib/localization';

export default function MobileSidebar() {
  const { t } = useLang();
  const location = useLocation();
  const { data: user, isLoading, error, refetch } = useGetUserProfileQuery();
  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  const mainNavigationItems = [
    { id: 'dashboard', label: t.sidebar.dashboard, path: '/', icon: LayoutDashboard },
    { id: 'portfolio', label: t.sidebar.portfolio, path: '/portfolio', icon: Briefcase },
    { id: 'markets', label: t.sidebar.markets, path: '/markets', icon: TrendingUp },
    { id: 'operations', label: t.sidebar.operations, path: '/operations', icon: CircleDollarSign },
  ];

  const extendedMenuItems = [
    { id: 'analytics', label: t.sidebar.analytics, path: '/analytics', icon: BarChart3 },
    { id: 'calendar', label: t.sidebar.calendar, path: '/calendar', icon: Calendar },
    { id: 'notifications', label: t.sidebar.notifications, path: '/notifications', icon: Bell },
  ];

  const isExtendedActive =
    extendedMenuItems.some((item) => location.pathname === item.path) ||
    location.pathname === '/settings';

  return (
    <div className="relative w-full">
      <Dialog>
        <DialogContent variant="bottom-sheet" className="flex flex-col gap-4 px-5 pt-5 pb-6">
          <div className="border-border border-b pb-4">
            {error ? (
              <ErrorState
                title=""
                description={errorMessage}
                onRetry={refetch}
                className="flex-row gap-2 p-0 text-xs"
              />
            ) : isLoading ? (
              <div className="flex items-center gap-3 px-1">
                <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ) : (
              <DialogClose>
                <Link
                  to="/settings"
                  className={cn(
                    'hover:bg-surface-secondary/70 rounded-ui flex h-14 items-center gap-3 px-2 transition-colors',
                    location.pathname === '/settings' && 'bg-primary/10 text-primary font-semibold',
                  )}
                >
                  <img
                    src={user?.avatarUrl || userImage}
                    alt={user?.name}
                    className="border-border h-11 w-11 shrink-0 rounded-full border object-cover"
                  />
                  <div className="flex min-w-0 flex-col text-left">
                    <span className="text-body text-foreground block truncate font-bold">
                      {user?.name || t.sidebar.guest}
                    </span>
                    <span className="text-caption text-foreground-muted block truncate">
                      {t.sidebar.profile}
                    </span>
                  </div>
                </Link>
              </DialogClose>
            )}
          </div>

          <nav className="flex flex-col gap-1.5">
            {extendedMenuItems.map(({ id, path, icon: Icon, label }) => {
              const isActive = location.pathname === path;
              return (
                <DialogClose key={id}>
                  <Link
                    to={path}
                    className={cn(
                      'rounded-ui hover:bg-surface-secondary/70 text-body text-foreground flex h-12 items-center gap-3 px-3 transition-colors',
                      isActive && 'bg-primary/10 text-primary font-bold',
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" strokeWidth={isActive ? 2 : 1.75} />
                    <span>{label}</span>
                  </Link>
                </DialogClose>
              );
            })}
          </nav>
        </DialogContent>

        <nav className="border-border bg-surface pb-safe relative z-50 flex h-16 w-full items-center justify-around border-t px-2 shadow-lg">
          {mainNavigationItems.map(({ id, path, label, icon: Icon }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={id}
                to={path}
                className={cn(
                  'text-caption flex h-full flex-1 flex-col items-center justify-center gap-1 text-center transition-colors',
                  isActive
                    ? 'text-primary font-medium'
                    : 'text-foreground-muted hover:text-foreground',
                )}
              >
                <Icon className="h-5 w-5 shrink-0" strokeWidth={isActive ? 2 : 1.75} />
                <span>{label}</span>
              </Link>
            );
          })}

          <DialogTrigger
            className={cn(
              'text-caption flex h-full flex-1 cursor-pointer flex-col items-center justify-center gap-1 text-center transition-colors',
              isExtendedActive
                ? 'text-primary font-medium'
                : 'text-foreground-muted hover:text-foreground',
            )}
          >
            <MoreHorizontal
              className="h-5 w-5 shrink-0"
              strokeWidth={isExtendedActive ? 2 : 1.75}
            />
            <span>{t.sidebar.more}</span>
          </DialogTrigger>
        </nav>
      </Dialog>
    </div>
  );
}
