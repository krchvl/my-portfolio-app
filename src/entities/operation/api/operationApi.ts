import { baseApi } from '@/shared/api/baseApi';
import { type Operation } from '../model/types';
import delay from '@/shared/lib/delay';

export let mockOperations: Operation[] = [
  {
    id: 'op-1',
    accountId: 'acc-1',
    accountTitle: 'Инвестиционный счет',
    type: 'buy',
    title: 'Газпром',
    quantity: 10,
    price: 145.3,
    totalAmount: 1453,
    currency: 'RUB',
    date: '2026-06-29T11:24:00.000Z',
  },
  {
    id: 'op-2',
    accountId: 'acc-2',
    accountTitle: 'Обычный счет',
    type: 'topUp',
    title: 'Пополнение счета',
    totalAmount: 50000,
    currency: 'RUB',
    date: '2026-06-29T09:15:00.000Z',
  },
  {
    id: 'op-3',
    accountId: 'acc-1',
    accountTitle: 'Инвестиционный счет',
    type: 'buy',
    title: 'Яндекс',
    quantity: 2,
    price: 3950,
    totalAmount: 7900,
    currency: 'RUB',
    date: '2026-06-28T16:42:00.000Z',
  },
  {
    id: 'op-4',
    accountId: 'acc-1',
    accountTitle: 'Инвестиционный счет',
    type: 'dividend',
    title: 'Выплата купонов (ОФЗ)',
    totalAmount: 1250,
    currency: 'RUB',
    date: '2026-06-28T10:30:00.000Z',
  },
  {
    id: 'op-5',
    accountId: 'acc-1',
    accountTitle: 'Инвестиционный счет',
    type: 'sell',
    title: 'ВТБ',
    quantity: 20,
    price: 102.45,
    totalAmount: 2049,
    currency: 'RUB',
    date: '2026-05-11T14:20:00.000Z',
  },
  {
    id: 'op-6',
    accountId: 'acc-1',
    accountTitle: 'Инвестиционный счет',
    type: 'buy',
    title: 'Яндекс',
    quantity: 3,
    price: 2540.5,
    totalAmount: 7621.5,
    currency: 'RUB',
    date: '2026-05-10T12:10:00.000Z',
  },
  {
    id: 'op-7',
    accountId: 'acc-2',
    accountTitle: 'Обычный счет',
    type: 'topUp',
    title: 'Пополнение счета',
    totalAmount: 30000,
    currency: 'RUB',
    date: '2026-05-09T09:30:00.000Z',
  },
  {
    id: 'op-8',
    accountId: 'acc-1',
    accountTitle: 'Инвестиционный счет',
    type: 'dividend',
    title: 'Роснефть (Дивиденды)',
    totalAmount: 950,
    currency: 'RUB',
    date: '2026-05-08T18:45:00.000Z',
  },
  {
    id: 'op-9',
    accountId: 'acc-2',
    accountTitle: 'Обычный счет',
    type: 'withdrawal',
    title: 'Вывод на карту',
    totalAmount: 15000,
    currency: 'RUB',
    date: '2026-05-07T12:15:00.000Z',
  },
];

export const addMockOperation = (operation: Operation) => {
  mockOperations = [operation, ...mockOperations];
};

export const operationApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getOperations: build.query<Operation[], number | undefined>({
      queryFn: async (limit) => {
        try {
          await delay(750);
          return { data: mockOperations.slice(0, limit) };
        } catch {
          return { error: 'Не удалось загрузить историю операций' };
        }
      },
      providesTags: ['Operation'],
    }),
  }),
});

export const { useGetOperationsQuery } = operationApi;
