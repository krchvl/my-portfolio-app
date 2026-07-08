import { z } from 'zod';
import { type NotificationCategory, type NotificationStatus } from '@/entities/notification';

export const NOTIFICATION_FILTER_TYPES: [NotificationCategory, ...NotificationCategory[]] = [
  'all',
  'finance',
  'portfolio',
  'market',
  'system',
];

export const NOTIFICATION_STATUSES: [NotificationStatus, ...NotificationStatus[]] = [
  'all',
  'unread',
  'read',
];

export const defaultNotificationFilters = {
  category: 'all' as NotificationCategory,
  status: 'all' as NotificationStatus,
};

export const notificationFiltersSchema = z.object({
  category: z.enum(NOTIFICATION_FILTER_TYPES).default('all'),
  status: z.enum(NOTIFICATION_STATUSES).default('all'),
});

export type NotificationFiltersFormValues = z.input<typeof notificationFiltersSchema>;
