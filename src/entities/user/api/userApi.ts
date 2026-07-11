import { baseApi } from '@/shared/api/baseApi';
import delay from '@/shared/lib/delay';
import type { User, NotificationSettings } from '../model/types';
import { mockUserData, createUpdatedUser } from '../model/mocks';

let localMockUserData = { ...mockUserData };

export const userApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getUserProfile: build.query<User, void>({
      queryFn: async () => {
        try {
          await delay(500);
          return { data: localMockUserData };
        } catch {
          return { error: 'Не удалось загрузить данные пользователя' };
        }
      },
      providesTags: ['User'],
    }),
    updateProfile: build.mutation<User, FormData>({
      queryFn: async (formData) => {
        try {
          await delay(500);
          localMockUserData = createUpdatedUser(localMockUserData, formData);
          return { data: localMockUserData };
        } catch {
          return { error: 'Не удалось обновить профиль' };
        }
      },
      invalidatesTags: ['User'],
    }),
    updateNotificationSettings: build.mutation<User, Partial<NotificationSettings>>({
      queryFn: async (patch) => {
        try {
          await delay(500);
          localMockUserData = createUpdatedUser(localMockUserData, {
            notificationSettings: { ...localMockUserData.notificationSettings, ...patch },
          });
          return { data: localMockUserData };
        } catch {
          return { error: 'Не удалось обновить настройки уведомлений' };
        }
      },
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
      queryFn: async (sessionId) => {
        try {
          await delay(300);
          const updatedSessions = localMockUserData.activeSessions.filter(
            (s) => s.id !== sessionId,
          );
          localMockUserData = createUpdatedUser(localMockUserData, {
            activeSessions: updatedSessions,
          });
          return { data: localMockUserData };
        } catch {
          return { error: 'Не удалось завершить сессию' };
        }
      },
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
      queryFn: async () => {
        try {
          await delay(300);
          const updatedSessions = localMockUserData.activeSessions.filter((s) => s.isCurrent);
          localMockUserData = createUpdatedUser(localMockUserData, {
            activeSessions: updatedSessions,
          });
          return { data: localMockUserData };
        } catch {
          return { error: 'Не удалось завершить другие сессии' };
        }
      },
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
