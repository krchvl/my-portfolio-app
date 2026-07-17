import { baseApi } from '@/shared/api/baseApi';
import type { User, NotificationSettings } from '../model/types';

export const userApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getUserProfile: build.query<User, void>({
      query: () => ({
        url: '/api/user/profile',
        method: 'GET',
      }),
      providesTags: ['User'],
    }),

    updateProfile: build.mutation<User, FormData>({
      query: (formData) => ({
        url: '/api/user/profile',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['User'],
    }),

    updateNotificationSettings: build.mutation<User, Partial<NotificationSettings>>({
      query: (patch) => ({
        url: '/api/user/profile/notifications',
        method: 'PATCH',
        body: patch,
      }),
      async onQueryStarted(patch, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          userApi.util.updateQueryData('getUserProfile', undefined, (draft) => {
            if (draft && draft.notificationSettings) {
              Object.assign(draft.notificationSettings, patch);
            }
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
    }),

    terminateSession: build.mutation<User, string>({
      query: (sessionId) => ({
        url: `/api/user/sessions/${sessionId}/terminate`,
        method: 'POST',
      }),
      async onQueryStarted(sessionId, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          userApi.util.updateQueryData('getUserProfile', undefined, (draft) => {
            if (draft && draft.activeSessions) {
              draft.activeSessions = draft.activeSessions.filter((s) => s.id !== sessionId);
            }
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
    }),

    terminateAllSessions: build.mutation<User, void>({
      query: () => ({
        url: '/api/user/sessions/terminate-all',
        method: 'POST',
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          userApi.util.updateQueryData('getUserProfile', undefined, (draft) => {
            if (draft && draft.activeSessions) {
              draft.activeSessions = draft.activeSessions.filter((s) => s.isCurrent);
            }
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
    }),
  }),
});

export const {
  useGetUserProfileQuery,
  useUpdateProfileMutation,
  useUpdateNotificationSettingsMutation,
  useTerminateSessionMutation,
  useTerminateAllSessionsMutation,
} = userApi;
