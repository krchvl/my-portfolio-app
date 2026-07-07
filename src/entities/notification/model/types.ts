export type NotificationCategory = 'all' | 'finance' | 'portfolio' | 'market' | 'system';

export type NotificationStatus = 'all' | 'unread' | 'read';

export interface Notification {
  id: string;
  title: string;
  description: string;
  category: NotificationCategory;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationStats {
  totalUnread: number;
}
