import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { configureStore } from '@reduxjs/toolkit';
import { type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { baseApi } from '@/shared/api/baseApi';
import { toastReducer } from '../model/toastSlice';
import { useNotify } from './useNotify';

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
      toast: toastReducer,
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

describe('useNotify', () => {
  it('should trigger mutation and dispatch success toast on notify', async () => {
    let capturedBody: unknown = null;

    server.use(
      http.post(`${BASE_URL}/api/notifications`, async ({ request }) => {
        capturedBody = await request.json();
        return HttpResponse.json({
          id: 'notif-1',
          title: 'Success',
          description: 'All good',
          category: 'system',
          isRead: false,
          createdAt: '2026-07-23T10:00:00Z',
        });
      }),
    );

    const { Wrapper, store } = createWrapper();
    const { result } = renderHook(() => useNotify(), { wrapper: Wrapper });

    const payload = {
      title: 'Успешно',
      description: 'Операция выполнена',
      category: 'system' as const,
      assetId: 'asset-123',
    };

    await act(async () => {
      await result.current.notify(payload);
    });

    expect(capturedBody).toEqual({
      title: 'Успешно',
      description: 'Операция выполнена',
      category: 'system',
      assetId: 'asset-123',
    });

    const toasts = store.getState().toast.toasts;
    expect(toasts).toHaveLength(1);
    expect(toasts[0]).toMatchObject({
      title: 'Успешно',
      description: 'Операция выполнена',
      type: 'success',
    });
  });

  it('should not dispatch success toast if mutation fails', async () => {
    server.use(
      http.post(`${BASE_URL}/api/notifications`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper, store } = createWrapper();
    const { result } = renderHook(() => useNotify(), { wrapper: Wrapper });

    await act(async () => {
      await expect(
        result.current.notify({
          title: 'Ошибка',
          description: 'Тест',
          category: 'system',
        }),
      ).rejects.toThrow();
    });

    const toasts = store.getState().toast.toasts;
    expect(toasts).toHaveLength(0);
  });

  it('should dispatch error toast on notifyError', () => {
    const { Wrapper, store } = createWrapper();
    const { result } = renderHook(() => useNotify(), { wrapper: Wrapper });

    act(() => {
      result.current.notifyError('Ошибка сети', 'Не удалось загрузить данные');
    });

    const toasts = store.getState().toast.toasts;
    expect(toasts).toHaveLength(1);
    expect(toasts[0]).toMatchObject({
      title: 'Ошибка сети',
      description: 'Не удалось загрузить данные',
      type: 'error',
      duration: 5000,
    });
  });
});
