import { useGetUserProfileQuery } from '@/entities/user';
import { Card } from '@/shared/ui/layout';
import { Skeleton } from '@/shared/ui/feedback';
import { Select } from '@/shared/ui/controls';
import {
  useAppDispatch,
  useAppSelector,
  setInterfaceLanguage,
  setPrimaryCurrency,
  setTimeZone,
  setDateFormat,
  type InterfaceLanguage,
  type PrimaryCurrency,
} from '@/app/store';

export function AppSettings() {
  const { isLoading } = useGetUserProfileQuery();
  const dispatch = useAppDispatch();
  const settings = useAppSelector((state) => state.appSettings);

  if (isLoading) {
    return (
      <Card variant="raised" className="flex w-full flex-col gap-5">
        <h3 className="text-h3">Предпочтения</h3>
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
      <h3 className="text-muted tracking-wide uppercase">Предпочтения</h3>

      <div className="flex flex-col gap-4">
        <div className="grid-layout-2">
          <div className="flex flex-col gap-1.5">
            <label>Язык интерфейса</label>
            <Select
              value={settings.interfaceLanguage}
              onChange={(e) => dispatch(setInterfaceLanguage(e.target.value as InterfaceLanguage))}
            >
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label>Валюта</label>
            <Select
              value={settings.primaryCurrency}
              onChange={(e) => dispatch(setPrimaryCurrency(e.target.value as PrimaryCurrency))}
            >
              <option value="RUB">RUB — Российский рубль</option>
              <option value="USD">USD — Доллар США</option>
              <option value="EUR">EUR — Евро</option>
            </Select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label>Часовой пояс</label>
          <Select value={settings.timeZone} onChange={(e) => dispatch(setTimeZone(e.target.value))}>
            <option value="Europe/Moscow">(UTC+3) Москва</option>
            <option value="Europe/London">(UTC+0) Лондон</option>
            <option value="America/New_York">(UTC-5) Нью-Йорк</option>
          </Select>
        </div>

        <div className="grid-layout-2">
          <div className="flex flex-col gap-1.5">
            <label>Формат даты</label>
            <Select
              value={settings.dateFormat}
              onChange={(e) => dispatch(setDateFormat(e.target.value))}
            >
              <option value="ДД.ММ.ГГГГ">ДД.ММ.ГГГГ</option>
              <option value="ГГГГ-ММ-ДД">ГГГГ-ММ-ДД</option>
              <option value="ММ/ДД/ГГГГ">ММ/ДД/ГГГГ</option>
            </Select>
          </div>
        </div>
      </div>
    </Card>
  );
}
