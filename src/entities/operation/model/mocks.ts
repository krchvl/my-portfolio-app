import { mockAssetDetails } from '@/entities/asset';
import type { Operation } from '@/entities/operation/model/types';

const getAssetData = (title: string) => {
  const asset = Object.values(mockAssetDetails).find(
    (a) => a.name.toLowerCase() === title.toLowerCase(),
  );
  return asset
    ? { iconUrl: asset.iconUrl, invertOnDark: asset.invertOnDark, categoryAsset: asset.category }
    : {};
};

const baseOperations: Operation[] = [
  {
    id: 'tx_8f21a9c4',
    accountId: 'acc-1',
    accountTitle: 'Инвестиционный',
    type: 'buy',
    title: 'Газпром',
    quantity: 10,
    price: 145.3,
    totalAmount: 1453 * 1.001,
    date: '2026-06-29T11:24:00.000Z',
  },
  {
    id: 'tx_3e5b710f',
    accountId: 'acc-2',
    accountTitle: 'Обычный',
    type: 'topUp',
    title: 'Пополнение счета',
    totalAmount: 50000,
    date: '2026-06-29T09:15:00.000Z',
  },
  {
    id: 'tx_a4d96c2b',
    accountId: 'acc-1',
    accountTitle: 'Инвестиционный',
    type: 'buy',
    title: 'Яндекс',
    quantity: 2,
    price: 3950,
    totalAmount: 7900 * 1.001,
    date: '2026-06-28T16:42:00.000Z',
  },
  {
    id: 'tx_1c8e30fa',
    accountId: 'acc-1',
    accountTitle: 'Инвестиционный',
    type: 'dividend',
    title: 'ОФЗ 26241',
    totalAmount: 1250,
    date: '2026-06-28T10:30:00.000Z',
  },
  {
    id: 'tx_7b0d54e1',
    accountId: 'acc-1',
    accountTitle: 'Инвестиционный',
    type: 'sell',
    title: 'ВТБ',
    quantity: 20,
    price: 102.45,
    totalAmount: 2049 * 1.001,
    date: '2026-05-11T14:20:00.000Z',
  },
  {
    id: 'tx_9e2f63b8',
    accountId: 'acc-1',
    accountTitle: 'Инвестиционный',
    type: 'buy',
    title: 'Яндекс',
    quantity: 3,
    price: 2540.5,
    totalAmount: 7621.5 * 1.001,
    date: '2026-05-10T12:10:00.000Z',
  },
  {
    id: 'tx_5c1a8d42',
    accountId: 'acc-2',
    accountTitle: 'Обычный',
    type: 'topUp',
    title: 'Пополнение счета',
    totalAmount: 30000,
    date: '2026-05-09T09:30:00.000Z',
  },
  {
    id: 'tx_2f4b0e97',
    accountId: 'acc-1',
    accountTitle: 'Инвестиционный',
    type: 'dividend',
    title: 'Amazon',
    totalAmount: 950,
    date: '2026-05-08T18:45:00.000Z',
  },
  {
    id: 'tx_6d3c7a5b',
    accountId: 'acc-2',
    accountTitle: 'Обычный',
    type: 'withdrawal',
    title: 'Вывод на карту',
    totalAmount: 15000,
    date: '2026-05-07T12:15:00.000Z',
  },
];

const initializeMockOperations = (): Operation[] => {
  return baseOperations.map((op) => {
    if (op.type === 'buy' || op.type === 'sell' || op.type === 'dividend') {
      return { ...op, ...getAssetData(op.title) } as Operation;
    }
    return { ...op, categoryAsset: undefined } as unknown as Operation;
  });
};

let operationsStorage: Operation[] | null = null;

export const getMockOperations = (): Operation[] => {
  if (!operationsStorage) {
    operationsStorage = initializeMockOperations();
  }
  return operationsStorage;
};

export const addMockOperation = (operation: Operation) => {
  if (!operationsStorage) {
    operationsStorage = initializeMockOperations();
  }

  const assetData =
    operation.type === 'buy' || operation.type === 'sell' || operation.type === 'dividend'
      ? getAssetData(operation.title)
      : { categoryAsset: undefined };

  operationsStorage = [{ ...operation, ...assetData }, ...operationsStorage];
};
