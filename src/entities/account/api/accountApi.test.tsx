import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { configureStore } from '@reduxjs/toolkit';
import { type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { baseApi } from '@/shared/api/baseApi';
import {
  useGetAccountsQuery,
  useGetDailyChangesQuery,
  useTransferFundsMutation,
  useTopUpAccountMutation,
  useWithdrawAccountMutation,
  type WithdrawResponseDTO,
  type WithdrawRequestPayload,
} from './accountApi';
import type { FinancialAccount, DailyChanges } from '../model/types';
import type { TopUpFormValues } from '@/features/top-up/model/filterSchema';

const originalRequest = window.Request;
window.Request = class extends originalRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    if (typeof input === 'string' && input.startsWith('/')) {
      super(`http://localhost${input}`, init);
    } else {
      super(input, init);
    }
  }
};

const BASE_URL = 'http://localhost';

const server = setupServer();

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const createTestStore = () =>
  configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  });

const createWrapper = () => {
  const store = createTestStore();
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );
  return { Wrapper, store };
};

describe('accountApi', () => {
  describe('Queries', () => {
    it('should fetch financial accounts matching FinancialAccount contract', async () => {
      const mockAccounts: FinancialAccount[] = [
        {
          id: 'acc-1',
          type: 'regular',
          balance: 150000,
          changeAmount: 1200,
          changePercent: 0.8,
        },
        {
          id: 'acc-2',
          type: 'investment',
          balance: 500000,
          changeAmount: -5000,
          changePercent: -1.0,
        },
      ];

      server.use(
        http.get(`${BASE_URL}/api/accounts`, () => {
          return HttpResponse.json(mockAccounts);
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(() => useGetAccountsQuery(), { wrapper: Wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockAccounts);
    });

    it('should fetch daily changes matching DailyChanges contract', async () => {
      const mockDailyChanges: DailyChanges = {
        profitPercent: 4.2,
        profitCurrency: 12500,
        income: 15000,
        loss: 2500,
        dividends: 800,
      };

      server.use(
        http.get(`${BASE_URL}/api/daily-changes`, () => {
          return HttpResponse.json(mockDailyChanges);
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(() => useGetDailyChangesQuery(), { wrapper: Wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockDailyChanges);
    });

    it('should handle API fetch failures', async () => {
      server.use(
        http.get(`${BASE_URL}/api/accounts`, () => {
          return new HttpResponse(null, { status: 500 });
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(() => useGetAccountsQuery(), { wrapper: Wrapper });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.error).toBeDefined();
    });
  });

  describe('Mutations', () => {
    it('should send transferFunds payload with correct body structure', async () => {
      let interceptedBody: unknown;

      server.use(
        http.post(`${BASE_URL}/api/accounts/transfer`, async ({ request }) => {
          interceptedBody = await request.json();
          return new HttpResponse(null, { status: 200 });
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(() => useTransferFundsMutation(), { wrapper: Wrapper });

      const [transfer] = result.current;
      const payload = { fromAccountId: 'acc-1', toAccountId: 'acc-2', amount: 5000 };

      await transfer(payload).unwrap();

      expect(interceptedBody).toEqual(payload);
    });

    it('should send topUpAccount payload with TopUpFormValues type structure', async () => {
      let interceptedBody: unknown;

      server.use(
        http.post(`${BASE_URL}/api/accounts/top-up`, async ({ request }) => {
          interceptedBody = await request.json();
          return new HttpResponse(null, { status: 200 });
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(() => useTopUpAccountMutation(), { wrapper: Wrapper });

      const [topUp] = result.current;
      const payload: TopUpFormValues = {
        method: 'card',
        amount: 10000,
        cardNumber: '1234567812345678',
        expiry: '12/28',
        cvc: '777',
      };

      await topUp(payload).unwrap();

      expect(interceptedBody).toEqual(payload);
    });

    it('should send withdrawAccount payload and handle WithdrawResponseDTO', async () => {
      const mockResponse: WithdrawResponseDTO = {
        status: 'REQUIRES_VERIFICATION',
        challengeId: 'ch-999',
        attemptsLeft: 3,
      };

      let interceptedBody: unknown;

      server.use(
        http.post(`${BASE_URL}/api/accounts/withdraw`, async ({ request }) => {
          interceptedBody = await request.json();
          return HttpResponse.json(mockResponse);
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(() => useWithdrawAccountMutation(), { wrapper: Wrapper });

      const [withdraw] = result.current;
      const payload: WithdrawRequestPayload = {
        method: 'sbp',
        amount: 20000,
        phone: '+7 (999) 000-00-00',
        bank: 'Tinkoff',
        challengeId: 'ch-999',
        authMethod: '2fa',
        code: '123456',
      };

      const response = await withdraw(payload).unwrap();

      expect(interceptedBody).toEqual(payload);
      expect(response).toEqual(mockResponse);
    });
  });

  describe('Tag Invalidation Rules', () => {
    it('should invalidate Account tag when withdraw status is success', async () => {
      let fetchCount = 0;

      server.use(
        http.get(`${BASE_URL}/api/accounts`, () => {
          fetchCount++;
          return HttpResponse.json([]);
        }),
        http.post(`${BASE_URL}/api/accounts/withdraw`, () => {
          const successResponse: WithdrawResponseDTO = { status: 'SUCCESS' };
          return HttpResponse.json(successResponse);
        }),
      );

      const { Wrapper } = createWrapper();

      const { result: queryResult } = renderHook(() => useGetAccountsQuery(), { wrapper: Wrapper });
      await waitFor(() => expect(queryResult.current.isSuccess).toBe(true));
      expect(fetchCount).toBe(1);

      const { result: mutationResult } = renderHook(() => useWithdrawAccountMutation(), {
        wrapper: Wrapper,
      });
      const [withdraw] = mutationResult.current;

      await withdraw({
        method: 'sbp',
        amount: 100,
        phone: '+79990000000',
        bank: 'Sber',
      }).unwrap();

      await waitFor(() => expect(fetchCount).toBe(2));
    });

    it('should not invalidate Account tag when withdraw status is not success', async () => {
      let fetchCount = 0;

      server.use(
        http.get(`${BASE_URL}/api/accounts`, () => {
          fetchCount++;
          return HttpResponse.json([]);
        }),
        http.post(`${BASE_URL}/api/accounts/withdraw`, () => {
          const failedResponse: WithdrawResponseDTO = { status: 'INVALID_CODE', attemptsLeft: 2 };
          return HttpResponse.json(failedResponse);
        }),
      );

      const { Wrapper } = createWrapper();

      const { result: queryResult } = renderHook(() => useGetAccountsQuery(), { wrapper: Wrapper });
      await waitFor(() => expect(queryResult.current.isSuccess).toBe(true));
      expect(fetchCount).toBe(1);

      const { result: mutationResult } = renderHook(() => useWithdrawAccountMutation(), {
        wrapper: Wrapper,
      });
      const [withdraw] = mutationResult.current;

      await withdraw({
        method: 'sbp',
        amount: 100,
        phone: '+79990000000',
        bank: 'Sber',
      }).unwrap();

      expect(fetchCount).toBe(1);
    });
  });
});
