import type { AssetCategory } from '@/entities/asset';

export type NotificationCategory = 'all' | 'finance' | 'portfolio' | 'market' | 'system';

export type NotificationStatus = 'all' | 'unread' | 'read';

export interface Notification {
  id: string;
  assetId?: string;
  iconUrl?: string;
  invertOnDark?: boolean;
  categoryAsset?: AssetCategory;
  title: string;
  description: string;
  category: NotificationCategory;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationStats {
  totalUnread: number;
}
