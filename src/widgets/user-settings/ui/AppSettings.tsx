import { useGetUserProfileQuery } from '@/entities/user';
import { Card } from '@/shared/ui/layout';
import { Skeleton } from '@/shared/ui/feedback';
import { Select } from '@/shared/ui/controls';
import { useAppDispatch, useAppSelector } from '@/app/store';
import {
  setPrimaryCurrency,
  setTimeZone,
  setDateFormat,
  type PrimaryCurrency,
} from '@/entities/app-settings';
import { setLanguage } from '@/entities/app-settings/slice/appSettingsSlice';
import type { Language } from '@/shared/lib/localization';
import { useLang } from '@/shared/lib/localization';

export function AppSettings() {
  const { isLoading } = useGetUserProfileQuery();
  const dispatch = useAppDispatch();
  const settings = useAppSelector((state) => state.appSettings);

  const { t } = useLang();

  if (isLoading) {
    return (
      <Card variant="raised" className="flex w-full flex-col gap-5">
        <h3 className="text-h3">{t.settings.preferences.title}</h3>
        <div className="grid-layout-2">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="grid-layout-2">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-1/2" />
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card variant="raised" className="flex w-full flex-col gap-5">
      <h3 className="text-muted tracking-wide uppercase">{t.settings.preferences.title}</h3>

      <div className="flex flex-col gap-4">
        <div className="grid-layout-2">
          <div className="flex flex-col gap-1.5">
            <label>{t.settings.preferences.language.title}</label>
            <Select
              value={settings.language}
              onChange={(e) => dispatch(setLanguage(e.target.value as Language))}
            >
              <option value="ru">{t.settings.preferences.language.choose.ru}</option>
              <option value="en">{t.settings.preferences.language.choose.en}</option>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label>{t.settings.preferences.currency.title}</label>
            <Select
              value={settings.primaryCurrency}
              onChange={(e) => dispatch(setPrimaryCurrency(e.target.value as PrimaryCurrency))}
            >
              <option value="RUB">{t.settings.preferences.currency.choose.rub}</option>
              <option value="USD">{t.settings.preferences.currency.choose.usd}</option>
              <option value="EUR">{t.settings.preferences.currency.choose.eur}</option>
            </Select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label>{t.settings.preferences.timezone.title}</label>
          <Select value={settings.timeZone} onChange={(e) => dispatch(setTimeZone(e.target.value))}>
            <option value="Europe/Moscow">{t.settings.preferences.timezone.choose.moscow}</option>
            <option value="Europe/London">{t.settings.preferences.timezone.choose.london}</option>
            <option value="America/New_York">
              {t.settings.preferences.timezone.choose.newYork}
            </option>
          </Select>
        </div>

        <div className="grid-layout-2">
          <div className="flex flex-col gap-1.5">
            <label>{t.settings.preferences.dateFormat.title}</label>
            <Select
              value={settings.dateFormat}
              onChange={(e) => dispatch(setDateFormat(e.target.value))}
            >
              <option value="ДД.ММ.ГГГГ">
                {t.settings.preferences.dateFormat.choose.dayFirst}
              </option>
              <option value="ГГГГ-ММ-ДД">
                {t.settings.preferences.dateFormat.choose.yearFirst}
              </option>
              <option value="ММ/ДД/ГГГГ">
                {t.settings.preferences.dateFormat.choose.monthFirst}
              </option>
            </Select>
          </div>
        </div>
      </div>
    </Card>
  );
}
