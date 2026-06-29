import { Tabs, TabsList, TabsTrigger } from '@/shared/ui/layout/Tabs';
import type { ChartPeriod } from '@/entities/asset';

interface PeriodSelectorProps {
  selected: ChartPeriod;
  onChange: (period: ChartPeriod) => void;
}

const periods: ChartPeriod[] = ['1Д', '1Н', '1М', '1Г'];

export default function PeriodSelector({ selected, onChange }: PeriodSelectorProps) {
  const handleValueChange = (value: string) => {
    onChange(value as ChartPeriod);
  };

  return (
    <Tabs value={selected} onValueChange={handleValueChange} className="w-auto">
      <TabsList label="Период графика">
        {periods.map((period) => (
          <TabsTrigger key={period} value={period}>
            {period}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
