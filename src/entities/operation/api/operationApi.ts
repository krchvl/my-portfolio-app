import { baseApi } from '@/shared/api/baseApi';
import { type Operation } from '../model/types';
import delay from '@/shared/lib/delay';
import { mockOperations } from '../model/mocks';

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
