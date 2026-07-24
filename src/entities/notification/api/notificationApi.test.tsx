import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { configureStore } from '@reduxjs/toolkit';
import { type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { baseApi } from '@/shared/api/baseApi';
import {
  useGetNotificationsQuery,
  useGetNotificationStatsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useAddNotificationMutation,
  useUpdateNotificationMutation,
} from './notificationApi';
import type {
  Notification,
  NotificationStats,
  NotificationCategory,
  NotificationStatus,
} from '../model/types';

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

const server = setupServer(
  http.get(`${BASE_URL}/api/notifications`, () => HttpResponse.json([])),
  http.get(`${BASE_URL}/api/notifications/stats`, () => HttpResponse.json({ totalUnread: 0 })),
);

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

describe('notificationApi', () => {
  it('should fetch notifications successfully with default parameters', async () => {
    const mockNotifications: Notification[] = [
      {
        id: 'notif-1',
        title: 'New Message',
        description: 'You have received a message',
        category: 'system',
        isRead: false,
        createdAt: '2026-07-23T10:00:00Z',
      },
    ];

    server.use(
      http.get(`${BASE_URL}/api/notifications`, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('category')).toBe('all');
        expect(url.searchParams.get('status')).toBe('all');
        return HttpResponse.json(mockNotifications);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetNotificationsQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockNotifications);
  });

  it('should fetch notifications with filtered category and status', async () => {
    const category: NotificationCategory = 'finance';
    const status: NotificationStatus = 'read';

    const mockNotifications: Notification[] = [
      {
        id: 'notif-2',
        title: 'Dividend Received',
        description: 'You received a dividend payout',
        category: 'finance',
        isRead: true,
        createdAt: '2026-07-23T11:00:00Z',
      },
    ];

    server.use(
      http.get(`${BASE_URL}/api/notifications`, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('category')).toBe('finance');
        expect(url.searchParams.get('status')).toBe('read');
        return HttpResponse.json(mockNotifications);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetNotificationsQuery({ category, status }), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockNotifications);
  });

  it('should fetch notification stats successfully', async () => {
    const mockStats: NotificationStats = {
      totalUnread: 5,
    };

    server.use(
      http.get(`${BASE_URL}/api/notifications/stats`, () => {
        return HttpResponse.json(mockStats);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetNotificationStatsQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockStats);
  });

  it('should mark single notification as read with optimistic update', async () => {
    let notifications: Notification[] = [
      {
        id: 'notif-1',
        title: 'New Message',
        description: 'Test message',
        category: 'system',
        isRead: false,
        createdAt: '2026-07-23T10:00:00Z',
      },
    ];

    let stats: NotificationStats = {
      totalUnread: 1,
    };

    server.use(
      http.get(`${BASE_URL}/api/notifications`, () => {
        return HttpResponse.json(notifications);
      }),
      http.get(`${BASE_URL}/api/notifications/stats`, () => {
        return HttpResponse.json(stats);
      }),
      http.post(`${BASE_URL}/api/notifications/notif-1/read`, () => {
        notifications = notifications.map((n) => (n.id === 'notif-1' ? { ...n, isRead: true } : n));
        stats = { totalUnread: 0 };
        return HttpResponse.json(notifications[0]);
      }),
    );

    const { Wrapper } = createWrapper();

    const { result: listResult } = renderHook(
      () => useGetNotificationsQuery({ category: 'all', status: 'all' }),
      { wrapper: Wrapper },
    );
    const { result: statsResult } = renderHook(() => useGetNotificationStatsQuery(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(listResult.current.isSuccess).toBe(true));
    await waitFor(() => expect(statsResult.current.isSuccess).toBe(true));

    const { result: mutationResult } = renderHook(() => useMarkAsReadMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      mutationResult.current[0]('notif-1');
    });

    await waitFor(() => {
      expect(listResult.current.data?.[0].isRead).toBe(true);
      expect(statsResult.current.data?.totalUnread).toBe(0);
    });

    await waitFor(() => expect(mutationResult.current[1].isSuccess).toBe(true));
  });

  it('should rollback optimistic update on markAsRead failure', async () => {
    const initialNotifications: Notification[] = [
      {
        id: 'notif-1',
        title: 'New Message',
        description: 'Test message',
        category: 'system',
        isRead: false,
        createdAt: '2026-07-23T10:00:00Z',
      },
    ];

    const initialStats: NotificationStats = {
      totalUnread: 1,
    };

    server.use(
      http.get(`${BASE_URL}/api/notifications`, () => {
        return HttpResponse.json(initialNotifications);
      }),
      http.get(`${BASE_URL}/api/notifications/stats`, () => {
        return HttpResponse.json(initialStats);
      }),
      http.post(`${BASE_URL}/api/notifications/notif-1/read`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper } = createWrapper();

    const { result: listResult } = renderHook(
      () => useGetNotificationsQuery({ category: 'all', status: 'all' }),
      { wrapper: Wrapper },
    );
    const { result: statsResult } = renderHook(() => useGetNotificationStatsQuery(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(listResult.current.isSuccess).toBe(true));
    await waitFor(() => expect(statsResult.current.isSuccess).toBe(true));

    const { result: mutationResult } = renderHook(() => useMarkAsReadMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      mutationResult.current[0]('notif-1');
    });

    await waitFor(() => expect(mutationResult.current[1].isError).toBe(true));

    expect(listResult.current.data?.[0].isRead).toBe(false);
    expect(statsResult.current.data?.totalUnread).toBe(1);
  });

  it('should mark all notifications as read with optimistic update', async () => {
    let notifications: Notification[] = [
      {
        id: 'notif-1',
        title: 'Msg 1',
        description: 'Text 1',
        category: 'portfolio',
        isRead: false,
        createdAt: '2026-07-23T10:00:00Z',
      },
      {
        id: 'notif-2',
        title: 'Msg 2',
        description: 'Text 2',
        category: 'market',
        isRead: false,
        createdAt: '2026-07-23T10:00:00Z',
      },
    ];

    let stats: NotificationStats = {
      totalUnread: 2,
    };

    server.use(
      http.get(`${BASE_URL}/api/notifications`, () => {
        return HttpResponse.json(notifications);
      }),
      http.get(`${BASE_URL}/api/notifications/stats`, () => {
        return HttpResponse.json(stats);
      }),
      http.post(`${BASE_URL}/api/notifications/read-all`, () => {
        notifications = notifications.map((n) => ({ ...n, isRead: true }));
        stats = { totalUnread: 0 };
        return new HttpResponse(null, { status: 200 });
      }),
    );

    const { Wrapper } = createWrapper();

    const { result: listResult } = renderHook(
      () => useGetNotificationsQuery({ category: 'all', status: 'all' }),
      { wrapper: Wrapper },
    );
    const { result: statsResult } = renderHook(() => useGetNotificationStatsQuery(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(listResult.current.isSuccess).toBe(true));
    await waitFor(() => expect(statsResult.current.isSuccess).toBe(true));

    const { result: mutationResult } = renderHook(() => useMarkAllAsReadMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      mutationResult.current[0]();
    });

    await waitFor(() => {
      expect(listResult.current.data?.every((n) => n.isRead)).toBe(true);
      expect(statsResult.current.data?.totalUnread).toBe(0);
    });

    await waitFor(() => expect(mutationResult.current[1].isSuccess).toBe(true));
  });

  it('should rollback optimistic update on markAllAsRead failure', async () => {
    const initialNotifications: Notification[] = [
      {
        id: 'notif-1',
        title: 'Msg 1',
        description: 'Text 1',
        category: 'portfolio',
        isRead: false,
        createdAt: '2026-07-23T10:00:00Z',
      },
    ];

    const initialStats: NotificationStats = {
      totalUnread: 1,
    };

    server.use(
      http.get(`${BASE_URL}/api/notifications`, () => {
        return HttpResponse.json(initialNotifications);
      }),
      http.get(`${BASE_URL}/api/notifications/stats`, () => {
        return HttpResponse.json(initialStats);
      }),
      http.post(`${BASE_URL}/api/notifications/read-all`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper } = createWrapper();

    const { result: listResult } = renderHook(
      () => useGetNotificationsQuery({ category: 'all', status: 'all' }),
      { wrapper: Wrapper },
    );
    const { result: statsResult } = renderHook(() => useGetNotificationStatsQuery(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(listResult.current.isSuccess).toBe(true));
    await waitFor(() => expect(statsResult.current.isSuccess).toBe(true));

    const { result: mutationResult } = renderHook(() => useMarkAllAsReadMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      mutationResult.current[0]();
    });

    await waitFor(() => expect(mutationResult.current[1].isError).toBe(true));

    expect(listResult.current.data?.[0].isRead).toBe(false);
    expect(statsResult.current.data?.totalUnread).toBe(1);
  });

  it('should add a new notification successfully', async () => {
    const newNotificationInput: Omit<Notification, 'id' | 'createdAt' | 'isRead'> = {
      title: 'Created Notification',
      description: 'Notification details',
      category: 'system',
    };

    const createdNotification: Notification = {
      ...newNotificationInput,
      id: 'notif-created-1',
      isRead: false,
      createdAt: '2026-07-23T12:00:00Z',
    };

    server.use(
      http.post(`${BASE_URL}/api/notifications`, async ({ request }) => {
        const body = await request.json();
        expect(body).toEqual(newNotificationInput);
        return HttpResponse.json(createdNotification);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useAddNotificationMutation(), { wrapper: Wrapper });

    act(() => {
      result.current[0](newNotificationInput);
    });

    await waitFor(() => expect(result.current[1].isSuccess).toBe(true));
    expect(result.current[1].data).toEqual(createdNotification);
  });

  it('should update a notification successfully', async () => {
    server.use(
      http.patch(`${BASE_URL}/api/notifications/notif-1`, async ({ request }) => {
        const body = await request.json();
        expect(body).toEqual({ isRead: true });
        return new HttpResponse(null, { status: 200 });
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useUpdateNotificationMutation(), { wrapper: Wrapper });

    act(() => {
      result.current[0]({ id: 'notif-1', isRead: true });
    });

    await waitFor(() => expect(result.current[1].isSuccess).toBe(true));
  });

  it('should handle server error response on fetching notifications', async () => {
    server.use(
      http.get(`${BASE_URL}/api/notifications`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetNotificationsQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
