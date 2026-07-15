import { type ChangeEvent } from 'react';
import { Switch } from '@/shared/ui/controls';
import cn from '@/shared/lib/clsx';
import { getEventCategories } from '../model/types';
import { useLang } from '@/shared/lib/localization';

interface CalendarCategoriesFilterProps {
  selectedTypes: string[];
  onChange: (types: string[]) => void;
  className?: string;
}

export function CalendarCategoriesFilter({
  selectedTypes,
  onChange,
  className,
}: CalendarCategoriesFilterProps) {
  const handleToggle = (categoryId: string, checked: boolean) => {
    if (checked) {
      onChange([...selectedTypes, categoryId]);
    } else {
      onChange(selectedTypes.filter((id) => id !== categoryId));
    }
  };

  const { t } = useLang();

  return (
    <div className={cn('flex flex-col gap-y-4 overflow-x-auto', className)}>
      <span className="text-muted tracking-wide uppercase">{t.calendar.categories.title}</span>

      <div className="flex flex-col gap-y-3">
        {getEventCategories(t).map((category) => {
          const isChecked = selectedTypes.includes(category.id) || selectedTypes.length === 0;

          return (
            <label
              key={category.id}
              className="group flex cursor-pointer items-center justify-between gap-x-3"
            >
              <div className="flex items-center gap-x-3">
                <div className={cn('size-2.5 shrink-0 rounded-full', `bg-${category.color}`)} />
                <span className="text-body font-medium">{category.label}</span>
              </div>

              <Switch
                checked={isChecked}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  handleToggle(category.id, e.target.checked)
                }
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}
