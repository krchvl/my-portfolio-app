import { baseApi } from '@/shared/api/baseApi';
import delay from '@/shared/lib/delay';
import { userImage } from '@/shared/assets/images';
import type { User, UserPreferences, NotificationSettings } from '../model/types';

const mockUserData: User = {
  id: 'user-0',
  name: 'Иван Иванов',
  email: 'ivan@example.com',
  avatarUrl: userImage,
  preferences: {
    interfaceLanguage: 'ru',
    primaryCurrency: 'RUB',
    timeZone: 'Europe/Moscow',
    dateFormat: 'ДД.ММ.ГГГГ',
  },
  notificationSettings: {
    pushEnabled: true,
    emailEnabled: true,
    dividendAlerts: true,
    priceAlerts: false,
  },
};

export const userApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getUserProfile: build.query<User, void>({
      queryFn: async () => {
        try {
          await delay(500);
          return { data: mockUserData };
        } catch {
          return { error: 'Не удалось загрузить данные пользователя' };
        }
      },
      providesTags: ['User'],
    }),
    updateProfile: build.mutation<User, Partial<Pick<User, 'name' | 'email' | 'avatarUrl'>>>({
      queryFn: async (patch) => {
        try {
          await delay(500);
          Object.assign(mockUserData, patch);
          return { data: mockUserData };
        } catch {
          return { error: 'Не удалось обновить профиль' };
        }
      },
      invalidatesTags: ['User'],
    }),
    updatePreferences: build.mutation<User, Partial<UserPreferences>>({
      queryFn: async (patch) => {
        try {
          await delay(500);
          Object.assign(mockUserData.preferences, patch);
          return { data: mockUserData };
        } catch {
          return { error: 'Не удалось обновить предпочтения' };
        }
      },
      invalidatesTags: ['User'],
    }),
    updateNotificationSettings: build.mutation<User, Partial<NotificationSettings>>({
      queryFn: async (patch) => {
        try {
          await delay(500);
          Object.assign(mockUserData.notificationSettings, patch);
          return { data: mockUserData };
        } catch {
          return { error: 'Не удалось обновить настройки уведомлений' };
        }
      },
      invalidatesTags: ['User'],
    }),
  }),
});

export const {
  useGetUserProfileQuery,
  useUpdateProfileMutation,
  useUpdatePreferencesMutation,
  useUpdateNotificationSettingsMutation,
} = userApi;
