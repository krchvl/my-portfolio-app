export type { User, NotificationSettings } from './model/types';
export {
  useGetUserProfileQuery,
  useUpdateProfileMutation,
  useUpdateNotificationSettingsMutation,
  useTerminateSessionMutation,
  useTerminateAllSessionsMutation,
} from './api/userApi';
