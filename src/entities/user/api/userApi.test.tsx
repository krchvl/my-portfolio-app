import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { configureStore } from '@reduxjs/toolkit';
import { type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { baseApi } from '@/shared/api/baseApi';
import {
  userApi,
  useGetUserProfileQuery,
  useUpdateProfileMutation,
  useUpdateNotificationSettingsMutation,
  useTerminateSessionMutation,
  useTerminateAllSessionsMutation,
} from './userApi';
import type { User } from '../model/types';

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

const mockUser: User = {
  id: 'usr-1',
  name: 'John Doe',
  email: 'john@example.com',
  avatarUrl: 'https://example.com/avatar.jpg',
  notificationSettings: {
    pushEnabled: true,
    emailEnabled: true,
    dividendAlerts: true,
    priceAlerts: false,
  },
  activeSessions: [
    {
      id: 'sess-1',
      device: 'Desktop',
      browser: 'Chrome',
      os: 'macOS',
      ip: '127.0.0.1',
      location: 'New York',
      isCurrent: true,
    },
    {
      id: 'sess-2',
      device: 'Mobile',
      browser: 'Safari',
      os: 'iOS',
      ip: '127.0.0.2',
      location: 'Los Angeles',
      isCurrent: false,
    },
  ],
};

const createTestStore = () =>
  configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  });

const createWrapper = (store = createTestStore()) => {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );
  return { Wrapper, store };
};

describe('userApi', () => {
  it('should fetch user profile successfully', async () => {
    server.use(
      http.get(`${BASE_URL}/api/user/profile`, () => {
        return HttpResponse.json(mockUser);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetUserProfileQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockUser);
  });

  it('should update user profile via FormData successfully', async () => {
    const updatedUser: User = { ...mockUser, name: 'Jane Doe' };

    server.use(
      http.post(`${BASE_URL}/api/user/profile`, () => {
        return HttpResponse.json(updatedUser);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useUpdateProfileMutation(), { wrapper: Wrapper });

    const formData = new FormData();
    formData.append('name', 'Jane Doe');

    act(() => {
      result.current[0](formData);
    });

    await waitFor(() => expect(result.current[1].isSuccess).toBe(true));
    expect(result.current[1].data).toEqual(updatedUser);
  });

  it('should optimistically update notification settings on success', async () => {
    server.use(
      http.get(`${BASE_URL}/api/user/profile`, () => {
        return HttpResponse.json(mockUser);
      }),
      http.patch(`${BASE_URL}/api/user/profile/notifications`, () => {
        return HttpResponse.json({
          ...mockUser,
          notificationSettings: { ...mockUser.notificationSettings, pushEnabled: false },
        });
      }),
    );

    const { Wrapper, store } = createWrapper();
    const { result: queryResult } = renderHook(() => useGetUserProfileQuery(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(queryResult.current.isSuccess).toBe(true));

    const { result: mutationResult } = renderHook(() => useUpdateNotificationSettingsMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      mutationResult.current[0]({ pushEnabled: false });
    });

    const cachedData = userApi.endpoints.getUserProfile.select(undefined)(store.getState()).data;
    expect(cachedData?.notificationSettings.pushEnabled).toBe(false);

    await waitFor(() => expect(mutationResult.current[1].isSuccess).toBe(true));
  });

  it('should rollback notification settings optimistic update on failure', async () => {
    server.use(
      http.get(`${BASE_URL}/api/user/profile`, () => {
        return HttpResponse.json(mockUser);
      }),
      http.patch(`${BASE_URL}/api/user/profile/notifications`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper, store } = createWrapper();
    const { result: queryResult } = renderHook(() => useGetUserProfileQuery(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(queryResult.current.isSuccess).toBe(true));

    const { result: mutationResult } = renderHook(() => useUpdateNotificationSettingsMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      mutationResult.current[0]({ pushEnabled: false });
    });

    await waitFor(() => expect(mutationResult.current[1].isError).toBe(true));

    const cachedData = userApi.endpoints.getUserProfile.select(undefined)(store.getState()).data;
    expect(cachedData?.notificationSettings.pushEnabled).toBe(true);
  });

  it('should rollback notification settings when draft or notificationSettings is missing', async () => {
    server.use(
      http.get(`${BASE_URL}/api/user/profile`, () => {
        return HttpResponse.json(null);
      }),
      http.patch(`${BASE_URL}/api/user/profile/notifications`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper } = createWrapper();
    const { result: mutationResult } = renderHook(() => useUpdateNotificationSettingsMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      mutationResult.current[0]({ pushEnabled: false });
    });

    await waitFor(() => expect(mutationResult.current[1].isError).toBe(true));
  });

  it('should optimistically remove session on terminateSession success', async () => {
    server.use(
      http.get(`${BASE_URL}/api/user/profile`, () => {
        return HttpResponse.json(mockUser);
      }),
      http.post(`${BASE_URL}/api/user/sessions/sess-2/terminate`, () => {
        return HttpResponse.json(mockUser);
      }),
    );

    const { Wrapper, store } = createWrapper();
    const { result: queryResult } = renderHook(() => useGetUserProfileQuery(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(queryResult.current.isSuccess).toBe(true));

    const { result: mutationResult } = renderHook(() => useTerminateSessionMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      mutationResult.current[0]('sess-2');
    });

    const cachedData = userApi.endpoints.getUserProfile.select(undefined)(store.getState()).data;
    expect(cachedData?.activeSessions).toHaveLength(1);
    expect(cachedData?.activeSessions[0].id).toBe('sess-1');

    await waitFor(() => expect(mutationResult.current[1].isSuccess).toBe(true));
  });

  it('should rollback session termination optimistic update on failure', async () => {
    server.use(
      http.get(`${BASE_URL}/api/user/profile`, () => {
        return HttpResponse.json(mockUser);
      }),
      http.post(`${BASE_URL}/api/user/sessions/sess-2/terminate`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper, store } = createWrapper();
    const { result: queryResult } = renderHook(() => useGetUserProfileQuery(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(queryResult.current.isSuccess).toBe(true));

    const { result: mutationResult } = renderHook(() => useTerminateSessionMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      mutationResult.current[0]('sess-2');
    });

    await waitFor(() => expect(mutationResult.current[1].isError).toBe(true));

    const cachedData = userApi.endpoints.getUserProfile.select(undefined)(store.getState()).data;
    expect(cachedData?.activeSessions).toHaveLength(2);
  });

  it('should rollback session termination when draft or activeSessions is missing', async () => {
    server.use(
      http.get(`${BASE_URL}/api/user/profile`, () => {
        return HttpResponse.json(null);
      }),
      http.post(`${BASE_URL}/api/user/sessions/sess-2/terminate`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper } = createWrapper();
    const { result: mutationResult } = renderHook(() => useTerminateSessionMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      mutationResult.current[0]('sess-2');
    });

    await waitFor(() => expect(mutationResult.current[1].isError).toBe(true));
  });

  it('should optimistically retain only current sessions on terminateAllSessions success', async () => {
    server.use(
      http.get(`${BASE_URL}/api/user/profile`, () => {
        return HttpResponse.json(mockUser);
      }),
      http.post(`${BASE_URL}/api/user/sessions/terminate-all`, () => {
        return HttpResponse.json(mockUser);
      }),
    );

    const { Wrapper, store } = createWrapper();
    const { result: queryResult } = renderHook(() => useGetUserProfileQuery(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(queryResult.current.isSuccess).toBe(true));

    const { result: mutationResult } = renderHook(() => useTerminateAllSessionsMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      mutationResult.current[0]();
    });

    const cachedData = userApi.endpoints.getUserProfile.select(undefined)(store.getState()).data;
    expect(cachedData?.activeSessions).toEqual([mockUser.activeSessions[0]]);

    await waitFor(() => expect(mutationResult.current[1].isSuccess).toBe(true));
  });

  it('should rollback terminateAllSessions optimistic update on failure', async () => {
    server.use(
      http.get(`${BASE_URL}/api/user/profile`, () => {
        return HttpResponse.json(mockUser);
      }),
      http.post(`${BASE_URL}/api/user/sessions/terminate-all`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper, store } = createWrapper();
    const { result: queryResult } = renderHook(() => useGetUserProfileQuery(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(queryResult.current.isSuccess).toBe(true));

    const { result: mutationResult } = renderHook(() => useTerminateAllSessionsMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      mutationResult.current[0]();
    });

    await waitFor(() => expect(mutationResult.current[1].isError).toBe(true));

    const cachedData = userApi.endpoints.getUserProfile.select(undefined)(store.getState()).data;
    expect(cachedData?.activeSessions).toHaveLength(2);
  });

  it('should rollback terminateAllSessions when draft or activeSessions is missing', async () => {
    server.use(
      http.get(`${BASE_URL}/api/user/profile`, () => {
        return HttpResponse.json(null);
      }),
      http.post(`${BASE_URL}/api/user/sessions/terminate-all`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper } = createWrapper();
    const { result: mutationResult } = renderHook(() => useTerminateAllSessionsMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      mutationResult.current[0]();
    });

    await waitFor(() => expect(mutationResult.current[1].isError).toBe(true));
  });
});
