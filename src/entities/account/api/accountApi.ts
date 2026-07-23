import { baseApi } from '@/shared/api/baseApi';
import type { DailyChanges, FinancialAccount } from '../model/types';
import type { TopUpFormValues } from '@/features/top-up/model/filterSchema';
import type { WithdrawFormValues } from '@/features/withdraw/model/filterSchema';

export interface WithdrawResponseDTO {
  status: 'SUCCESS' | 'REQUIRES_VERIFICATION' | 'INVALID_CODE' | 'REJECTED';
  message?: string;
  challengeId?: string;
  attemptsLeft?: number;
  operation?: unknown;
}

export interface WithdrawExtraParams {
  challengeId?: string;
  authMethod?: 'pin' | '2fa';
  code?: string;
}

export type WithdrawRequestPayload = WithdrawFormValues & WithdrawExtraParams;

export const accountApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAccounts: build.query<FinancialAccount[], void>({
      query: () => '/api/accounts',
      providesTags: ['Account'],
    }),
    getDailyChanges: build.query<DailyChanges, void>({
      query: () => '/api/daily-changes',
      providesTags: ['Account'],
    }),
    transferFunds: build.mutation<
      void,
      { fromAccountId: string; toAccountId: string; amount: number }
    >({
      query: (body) => ({
        url: '/api/accounts/transfer',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Account', 'Operation'],
    }),
    topUpAccount: build.mutation<void, TopUpFormValues>({
      query: (body) => ({
        url: '/api/accounts/top-up',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Account', 'Operation'],
    }),
    withdrawAccount: build.mutation<WithdrawResponseDTO, WithdrawRequestPayload>({
      query: (body) => ({
        url: '/api/accounts/withdraw',
        method: 'POST',
        body,
      }),
      invalidatesTags: (result) => (result?.status === 'SUCCESS' ? ['Account', 'Operation'] : []),
    }),
  }),
});

export const {
  useGetAccountsQuery,
  useGetDailyChangesQuery,
  useTransferFundsMutation,
  useTopUpAccountMutation,
  useWithdrawAccountMutation,
} = accountApi;
