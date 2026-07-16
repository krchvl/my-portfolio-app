import { Tabs, TabsList, TabsTrigger } from '@/shared/ui/layout/Tabs';
import type { ChartPeriod } from '@/entities/asset';
import { useLang } from '@/shared/lib/localization';
import { getPeriodLabel } from '@/shared/lib/period';

interface PeriodSelectorProps {
  selected: ChartPeriod;
  onChange: (period: ChartPeriod) => void;
}

const periods: ChartPeriod[] = ['1Д', '1Н', '1М', '1Г'];

export default function PeriodSelector({ selected, onChange }: PeriodSelectorProps) {
  const { t } = useLang();

  const handleValueChange = (value: string) => {
    onChange(value as ChartPeriod);
  };

  return (
    <Tabs value={selected} onValueChange={handleValueChange} className="w-auto">
      <TabsList label={t.dashboard.periods.title}>
        {periods.map((period) => (
          <TabsTrigger key={period} value={period}>
            {getPeriodLabel(period, t)}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
