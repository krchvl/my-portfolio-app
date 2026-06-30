export type { User, NotificationSettings, UserPreferences } from './model/types';
export {
  useGetUserProfileQuery,
  useUpdateProfileMutation,
  useUpdatePreferencesMutation,
  useUpdateNotificationSettingsMutation,
} from './api/userApi';
