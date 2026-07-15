import { useGetUserProfileQuery } from '@/entities/user';
import { Card } from '@/shared/ui/layout';
import { Skeleton } from '@/shared/ui/feedback';
import { RadioGroup, RadioGroupItem } from '@/shared/ui/controls';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { setTheme, type AppTheme } from '@/entities/app-settings';
import cn from '@/shared/lib/clsx';
import { useLang } from '@/shared/lib/localization';

interface ThemePreviewLayoutProps {
  className?: string;
}

export function ThemePreviewLayout({ className }: ThemePreviewLayoutProps) {
  return (
    <div className={cn('border-border rounded-ui h-24 w-44 border p-3 transition-all', className)}>
      <div className="bg-skeleton-highlight h-3 w-12 rounded-sm" />
      <div className="mt-2 flex gap-2">
        <div className="bg-skeleton-highlight h-10 w-12 rounded-sm" />
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="bg-skeleton-highlight h-2 w-full rounded-sm" />
          <div className="bg-skeleton-highlight h-2 w-2/3 rounded-sm" />
        </div>
      </div>
    </div>
  );
}

export function ThemeSettings() {
  const { isLoading } = useGetUserProfileQuery();
  const dispatch = useAppDispatch();
  const currentTheme = useAppSelector((state) => state.appSettings.theme);

  const { t } = useLang();

  const handleThemeChange = (value: string) => {
    dispatch(setTheme(value as AppTheme));
  };

  if (isLoading) {
    return (
      <Card variant="raised" className="flex min-h-64 w-full flex-col gap-5">
        <h3 className="text-muted tracking-wide uppercase">{t.settings.theme.title}</h3>
        <div className="flex gap-6">
          <Skeleton className="rounded-ui h-24 w-44" />
          <Skeleton className="rounded-ui h-24 w-44" />
        </div>
      </Card>
    );
  }

  return (
    <Card variant="raised" className="flex w-full flex-col gap-5">
      <h3 className="text-muted tracking-wide uppercase">{t.settings.theme.title}</h3>

      <RadioGroup
        value={currentTheme}
        onValueChange={handleThemeChange}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-wrap items-center justify-around gap-6">
          <RadioGroupItem value="light" className="flex items-start">
            <div className="flex flex-col gap-y-5">
              <span className="relative -top-0.5 left-0 text-left">
                {t.settings.theme.variants.light}
              </span>
              <ThemePreviewLayout
                className={cn(
                  'bg-white/40',
                  currentTheme === 'light' && 'border-primary ring-primary ring-1',
                )}
              />
            </div>
          </RadioGroupItem>

          <RadioGroupItem value="dark" className="flex items-start">
            <div className="flex flex-col gap-y-5">
              <span className="relative -top-0.5 left-0 text-left">
                {t.settings.theme.variants.dark}
              </span>
              <ThemePreviewLayout
                className={cn(
                  'bg-black/70',
                  currentTheme === 'dark' && 'border-primary ring-primary ring-1',
                )}
              />
            </div>
          </RadioGroupItem>

          <RadioGroupItem value="system" className="items-start gap-3">
            <div className="flex flex-col gap-y-5">
              <span className="relative -top-0.5 left-0 text-left">
                {t.settings.theme.variants.system}
              </span>
              <div
                className={cn(
                  'border-border rounded-ui relative h-24 w-44 overflow-hidden border transition-all',
                  currentTheme === 'system' && 'border-primary ring-primary ring-1',
                )}
              >
                <div className="absolute inset-y-0 right-1/2 left-0 bg-white/40">
                  <ThemePreviewLayout className="w-full border-none" />
                </div>
                <div className="absolute inset-y-0 right-0 left-1/2 bg-black/70 scheme-dark">
                  <ThemePreviewLayout className="w-full border-none" />
                </div>
              </div>
            </div>
          </RadioGroupItem>
        </div>
      </RadioGroup>
    </Card>
  );
}
