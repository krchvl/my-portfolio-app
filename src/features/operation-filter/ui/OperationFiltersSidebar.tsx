import { useEffect } from 'react';
import { Calendar, RussianRuble } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Checkbox, Input } from '@/shared/ui/controls';
import { Dialog, DialogContent, BaseModal } from '@/shared/ui/overlays';
import {
  defaultFilters,
  operationFiltersSchema,
  type OperationFiltersFormValues,
  type OperationFiltersOutput,
} from '../model/filterSchema';
import cn from '@/shared/lib/clsx';
import { useLang } from '@/shared/lib/localization';

interface OperationFiltersSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (data: OperationFiltersFormValues) => void;
  filters: OperationFiltersFormValues;
}

export function OperationFiltersSidebar({
  isOpen,
  onClose,
  onSubmit,
  filters,
}: OperationFiltersSidebarProps) {
  const { t } = useLang();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    getValues,
    formState: { errors },
  } = useForm<OperationFiltersFormValues, unknown, OperationFiltersOutput>({
    resolver: zodResolver(operationFiltersSchema),
    defaultValues: filters,
  });

  const PERIOD_OPTIONS = [
    { id: 'today', label: t.operations.filters.period.today },
    { id: 'yesterday', label: t.operations.filters.period.yesterday },
    { id: 'week', label: t.operations.filters.period.week },
    { id: 'month', label: t.operations.filters.period.month },
    { id: 'quarter', label: t.operations.filters.period.quarter },
    { id: 'year', label: t.operations.filters.period.year },
    { id: 'custom', label: t.operations.filters.period.custom },
  ] as const;

  const TYPE_OPTIONS = [
    { id: 'buy', label: t.operations.filters.type.buy },
    { id: 'sell', label: t.operations.filters.type.sell },
    { id: 'dividend', label: t.operations.filters.type.dividends },
    { id: 'topUp', label: t.operations.filters.type.deposit },
    { id: 'withdrawal', label: t.operations.filters.type.withdraw },
    { id: 'transfer', label: t.operations.filters.type.transfer },
  ] as const;

  const INSTRUMENT_OPTIONS = [
    { id: 'shares', label: t.operations.filters.instruments.stocks },
    { id: 'etf', label: t.operations.filters.instruments.funds },
    { id: 'bonds', label: t.operations.filters.instruments.bonds },
    { id: 'currency', label: t.operations.filters.instruments.currency },
  ] as const;

  useEffect(() => {
    if (isOpen) {
      reset(filters);
    }
  }, [isOpen, filters, reset]);

  const selectedPeriod = useWatch({ control, name: 'periodType' });
  const selectedTypes = useWatch({ control, name: 'types' }) || [];
  const selectedInstruments = useWatch({ control, name: 'instruments' }) || [];

  const handlePeriodSelect = (id: OperationFiltersFormValues['periodType']) => {
    if (selectedPeriod === id) {
      setValue('periodType', undefined);
    } else {
      setValue('periodType', id);
    }
  };

  const handleInstrumentToggle = (id: (typeof INSTRUMENT_OPTIONS)[number]['id']) => {
    const updated = selectedInstruments.includes(id)
      ? selectedInstruments.filter((item) => item !== id)
      : [...selectedInstruments, id];
    setValue('instruments', updated);
  };

  const handleTypeToggle = (id: (typeof TYPE_OPTIONS)[number]['id'], checked: boolean) => {
    const updated = checked ? [...selectedTypes, id] : selectedTypes.filter((item) => item !== id);
    setValue('types', updated);
  };

  const handleFormSubmit = () => {
    if (onSubmit) onSubmit(getValues());
    onClose();
  };

  const handleReset = () => {
    reset(defaultFilters);
    if (onSubmit) onSubmit(defaultFilters);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="fixed inset-y-3 right-0 z-50 flex h-[90%] w-full max-w-md flex-col rounded-lg border px-3 py-5 shadow-xl md:inset-y-3 md:right-3 md:h-[97%]">
        <form onSubmit={handleSubmit(handleFormSubmit)} className="flex h-full w-full flex-col">
          <BaseModal
            title={t.operations.filtersButton}
            onClose={onClose}
            footer={
              <div className="border-border bg-surface sticky bottom-0 flex items-center justify-between gap-3 border-t px-6 pt-4 pb-4">
                <Button type="button" variant="secondary" className="w-1/2" onClick={handleReset}>
                  {t.operations.filters.actions.reset || 'Сбросить'}
                </Button>
                <Button type="submit" variant="primary" className="w-1/2">
                  {t.operations.filters.actions.apply || 'Применить'}
                </Button>
              </div>
            }
          >
            <div className="max-h-[calc(100vh-220px)] scrollbar-thin overflow-y-auto px-6 pb-6">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-4">
                  <span className="text-h3 normal-case">{t.operations.filters.period.title}</span>
                  <div className="border-border grid grid-cols-2 gap-y-2 rounded-md border p-1.5">
                    {PERIOD_OPTIONS.map((opt) => {
                      const isActive = selectedPeriod === opt.id;
                      return (
                        <Button
                          key={opt.id}
                          type="button"
                          variant="transparent"
                          onClick={() => handlePeriodSelect(opt.id)}
                          className={cn(
                            'rounded-ui text-body cursor-pointer px-3 py-2 font-medium transition-colors last:col-start-1 last:col-end-3 [&_span]:w-full',
                            isActive &&
                              'bg-primary/10 border-primary/30 text-primary hover:bg-primary/10 hover:text-primary hover:border-primary/30 border hover:border',
                          )}
                        >
                          {opt.label}
                        </Button>
                      );
                    })}
                  </div>

                  {selectedPeriod === 'custom' && (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-3">
                        <Input
                          type="date"
                          size="md"
                          error={!!errors.dateFrom || !!errors.dateTo}
                          rightIcon={<Calendar className="size-5" />}
                          {...register('dateFrom')}
                        />
                        <span className="text-foreground-muted">—</span>
                        <Input
                          type="date"
                          size="md"
                          error={!!errors.dateTo}
                          rightIcon={<Calendar className="size-5" />}
                          {...register('dateTo')}
                        />
                      </div>
                      {errors.dateTo?.message && (
                        <span className="text-danger text-caption">{errors.dateTo.message}</span>
                      )}
                    </div>
                  )}
                </div>

                <hr className="border-border" />

                <div className="flex flex-col gap-4">
                  <span className="text-h3 normal-case">{t.operations.filters.type.title}</span>
                  <div className="flex flex-col gap-3">
                    {TYPE_OPTIONS.map((opt) => (
                      <Checkbox
                        key={opt.id}
                        label={opt.label}
                        checked={selectedTypes.includes(opt.id)}
                        onChange={(e) => handleTypeToggle(opt.id, e.target.checked)}
                      />
                    ))}
                  </div>
                </div>

                <hr className="border-border" />

                <div className="flex flex-col gap-4">
                  <span className="text-h3 normal-case">
                    {t.operations.filters.instruments.title}
                  </span>
                  <div className="border-border grid grid-cols-2 gap-2 rounded-md border p-1.5">
                    {INSTRUMENT_OPTIONS.map((opt) => {
                      const isActive = selectedInstruments.includes(opt.id);
                      return (
                        <Button
                          key={opt.id}
                          type="button"
                          variant="transparent"
                          onClick={() => handleInstrumentToggle(opt.id)}
                          className={cn(
                            'rounded-ui text-body cursor-pointer px-1 py-2 font-medium transition-colors',
                            isActive &&
                              'bg-primary/10 border-primary/30 text-primary hover:bg-primary/10 hover:text-primary hover:border-primary/30 border hover:border',
                          )}
                        >
                          {opt.label}
                        </Button>
                      );
                    })}
                  </div>
                </div>

                <hr className="border-border" />

                <div className="flex flex-col gap-4">
                  <span className="text-h3 normal-case">{t.operations.filters.amount.title}</span>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-3">
                      <Input
                        placeholder="от"
                        size="md"
                        error={!!errors.amountFrom || !!errors.amountTo}
                        rightIcon={<RussianRuble className="size-5" />}
                        {...register('amountFrom')}
                      />
                      <span className="text-foreground-muted">—</span>
                      <Input
                        placeholder="до"
                        size="md"
                        error={!!errors.amountTo}
                        rightIcon={<RussianRuble className="size-5" />}
                        {...register('amountTo')}
                      />
                    </div>
                    {errors.amountTo?.message && (
                      <span className="text-danger text-caption">{errors.amountTo.message}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </BaseModal>
        </form>
      </DialogContent>
    </Dialog>
  );
}
