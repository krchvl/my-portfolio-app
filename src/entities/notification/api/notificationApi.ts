import { baseApi } from '@/shared/api/baseApi';
import type {
  Notification,
  NotificationCategory,
  NotificationStats,
  NotificationStatus,
} from '../model/types';

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getNotifications: build.query<
      Notification[],
      { category?: NotificationCategory | 'all'; status?: NotificationStatus } | void
    >({
      query: (args) => {
        const { category = 'all', status = 'all' } = args || {};
        return {
          url: '/api/notifications',
          params: { category, status },
        };
      },
      providesTags: ['Notification'],
    }),

    getNotificationStats: build.query<NotificationStats, void>({
      query: () => '/api/notifications/stats',
      providesTags: ['NotificationStats'],
    }),

    markAsRead: build.mutation<Notification, string>({
      query: (id) => ({
        url: `/api/notifications/${id}/read`,
        method: 'POST',
      }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        const patchList = dispatch(
          notificationApi.util.updateQueryData(
            'getNotifications',
            { category: 'all', status: 'all' },
            (draft) => {
              const item = draft.find((n) => n.id === id);
              if (item) item.isRead = true;
            },
          ),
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
      query: () => ({
        url: '/api/notifications/read-all',
        method: 'POST',
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        const patchList = dispatch(
          notificationApi.util.updateQueryData(
            'getNotifications',
            { category: 'all', status: 'all' },
            (draft) => {
              draft.forEach((n) => {
                n.isRead = true;
              });
            },
          ),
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

    addNotification: build.mutation<
      Notification,
      Omit<Notification, 'id' | 'createdAt' | 'isRead'>
    >({
      query: (notificationData) => ({
        url: '/api/notifications',
        method: 'POST',
        body: notificationData,
      }),
      invalidatesTags: ['Notification', 'NotificationStats'],
    }),

    updateNotification: build.mutation<void, { id: string; isRead: boolean }>({
      query: ({ id, ...updatedFields }) => ({
        url: `/api/notifications/${id}`,
        method: 'PATCH',
        body: updatedFields,
      }),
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
