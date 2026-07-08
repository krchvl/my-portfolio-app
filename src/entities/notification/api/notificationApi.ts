import { baseApi } from '@/shared/api/baseApi';
import delay from '@/shared/lib/delay';
import type {
  Notification,
  NotificationCategory,
  NotificationStats,
  NotificationStatus,
} from '../model/types';
import {
  getMockNotifications,
  updateMockNotification,
  markAllMockNotificationsAsRead,
  getMockNotificationStats,
  addMockNotification,
} from '../model/mocks';
import { mockAssetDetails } from '@/entities/asset';

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getNotifications: build.query<
      Notification[],
      { category?: NotificationCategory | 'all'; status?: NotificationStatus }
    >({
      queryFn: async (args) => {
        try {
          await delay(600);
          const { category = 'all', status = 'all' } = args || {};
          let result = getMockNotifications();

          if (category !== 'all') {
            result = result.filter((n) => n.category === category);
          }

          if (status === 'unread') {
            result = result.filter((n) => !n.isRead);
          } else if (status === 'read') {
            result = result.filter((n) => n.isRead);
          }

          const sortedData = [...result].sort((a, b) => {
            if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          });

          const extendedData: Notification[] = sortedData.map((n) => {
            if (!n.assetId) return n;

            const asset = mockAssetDetails[n.assetId];
            if (!asset) return n;

            return {
              ...n,
              iconUrl: asset.iconUrl,
              invertOnDark: asset.invertOnDark,
              categoryAsset: asset.category,
            };
          });

          return { data: extendedData };
        } catch {
          return { error: 'Не удалось загрузить список уведомлений' };
        }
      },
      providesTags: ['Notification'],
    }),

    getNotificationStats: build.query<NotificationStats, void>({
      queryFn: async () => {
        try {
          await delay(300);
          const stats = getMockNotificationStats();
          return { data: stats };
        } catch {
          return { error: 'Не удалось загрузить статистику уведомлений' };
        }
      },
      providesTags: ['NotificationStats'],
    }),

    markAsRead: build.mutation<Notification, string>({
      queryFn: async (id) => {
        try {
          await delay(300);
          const notifications = getMockNotifications();
          const target = notifications.find((n) => n.id === id);

          if (!target) return { error: 'Уведомление не найдено' };

          updateMockNotification(id, { isRead: true });

          const updated = { ...target, isRead: true };
          return { data: updated };
        } catch {
          return { error: 'Ошибка при更新 статуса уведомления' };
        }
      },
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        const patchList = dispatch(
          notificationApi.util.updateQueryData('getNotifications', { category: 'all' }, (draft) => {
            const item = draft.find((n) => n.id === id);
            if (item) item.isRead = true;
          }),
        );

        const patchStats = dispatch(
          notificationApi.util.updateQueryData('getNotificationStats', undefined, (draft) => {
            if (draft.totalUnread > 0) draft.totalUnread -= 1;
          }),
        );

        try {
          await queryFulfilled;
        } catch {
          patchList.undo();
          patchStats.undo();
        }
      },
      invalidatesTags: ['Notification', 'NotificationStats'],
    }),

    markAllAsRead: build.mutation<void, void>({
      queryFn: async () => {
        try {
          await delay(500);
          markAllMockNotificationsAsRead();
          return { data: undefined };
        } catch {
          return { error: 'Ошибка при чтении всех уведомлений' };
        }
      },
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        const patchList = dispatch(
          notificationApi.util.updateQueryData('getNotifications', { category: 'all' }, (draft) => {
            draft.forEach((n) => {
              n.isRead = true;
            });
          }),
        );

        const patchStats = dispatch(
          notificationApi.util.updateQueryData('getNotificationStats', undefined, (draft) => {
            draft.totalUnread = 0;
          }),
        );

        try {
          await queryFulfilled;
        } catch {
          patchList.undo();
          patchStats.undo();
        }
      },
      invalidatesTags: ['Notification', 'NotificationStats'],
    }),
    addNotification: build.mutation<Notification, Omit<Notification, 'isRead' | 'createdAt'>>({
      queryFn: async (notificationData) => {
        try {
          await delay(100);

          addMockNotification(notificationData);

          const latest = getMockNotifications()[0];
          return { data: latest };
        } catch {
          return { error: 'Не удалось создать уведомление' };
        }
      },
      invalidatesTags: ['Notification', 'NotificationStats'],
    }),
    updateNotification: build.mutation<void, { id: string; isRead: boolean }>({
      queryFn: async ({ id, ...updatedFields }) => {
        try {
          updateMockNotification(id, updatedFields);
          return { data: undefined };
        } catch {
          return { error: 'Не удалось обновить уведомление' };
        }
      },
      invalidatesTags: ['Notification', 'NotificationStats'],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetNotificationStatsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useAddNotificationMutation,
  useUpdateNotificationMutation,
} = notificationApi;
