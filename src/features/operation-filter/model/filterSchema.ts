import type { AssetCategory } from '@/entities/asset';
import type { OperationType } from '@/entities/operation';
import { z } from 'zod';

const OPERATION_TYPES: [OperationType, ...OperationType[]] = [
  'buy',
  'sell',
  'topUp',
  'withdrawal',
  'dividend',
  'transfer',
];
const INSTRUMENT_CATEGORIES: [AssetCategory, ...AssetCategory[]] = [
  'shares',
  'etf',
  'bonds',
  'currency',
];

export const defaultFilters: OperationFiltersFormValues = {
  periodType: undefined,
  dateFrom: '',
  dateTo: '',
  types: ['buy', 'sell', 'dividend', 'topUp', 'withdrawal', 'transfer'],
  instruments: ['shares', 'bonds', 'etf', 'currency'],
  amountFrom: '',
  amountTo: '',
};

const emptyToUndefined = z.preprocess(
  (val) => (val === '' ? undefined : val),
  z.string().optional(),
);

const numericEmptyToUndefined = z.preprocess(
  (val) => (val === '' || val === undefined ? undefined : Number(val)),
  z.number().nonnegative().optional(),
);

export const operationFiltersSchema = z
  .object({
    search: z.string().optional(),
    periodType: z
      .enum(['today', 'yesterday', 'week', 'month', 'quarter', 'year', 'custom'])
      .optional(),
    dateFrom: emptyToUndefined,
    dateTo: emptyToUndefined,
    types: z.array(z.enum(OPERATION_TYPES)).default([]),
    instruments: z.array(z.enum(INSTRUMENT_CATEGORIES)).default([]),
    amountFrom: numericEmptyToUndefined,
    amountTo: numericEmptyToUndefined,
  })
  .refine(
    (data) =>
      !(
        data.amountFrom !== undefined &&
        data.amountTo !== undefined &&
        data.amountFrom > data.amountTo
      ),
    {
      message: 'Минимальная сумма не может быть больше максимальной',
      path: ['amountTo'],
    },
  )
  .refine(
    (data) => !(data.dateFrom && data.dateTo && new Date(data.dateFrom) > new Date(data.dateTo)),
    {
      message: 'Дата начала не может быть позже даты окончания',
      path: ['dateTo'],
    },
  );

export type OperationFiltersFormValues = z.input<typeof operationFiltersSchema>;

export type OperationFiltersOutput = z.output<typeof operationFiltersSchema>;
