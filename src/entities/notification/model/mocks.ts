import type { Notification, NotificationStats } from './types';

let mockNotifications: Notification[] = [
  {
    id: 'nt-1',
    title: 'Сбербанк вырос на 3.24%',
    description: 'Цена достигла 327,45 ₽ (+10,25 ₽)',
    category: 'finance',
    isRead: false,
    createdAt: '2026-07-07T11:40:00.000Z',
  },
  {
    id: 'nt-2',
    title: 'Дивиденды зачислены',
    description: 'Газпром выплатил вам 1 250 ₽',
    category: 'portfolio',
    isRead: false,
    createdAt: '2026-07-07T10:55:00.000Z',
  },
  {
    id: 'nt-3',
    title: 'Куплен ETF SPY',
    description: '3 шт. по цене 45 875 ₽',
    category: 'portfolio',
    isRead: false,
    createdAt: '2026-07-07T10:32:00.000Z',
  },
  {
    id: 'nt-4',
    title: 'Цена Apple достигла вашей цели',
    description: 'Текущая цена 18 450 ₽',
    category: 'market',
    isRead: true,
    createdAt: '2026-07-06T18:45:00.000Z',
  },
  {
    id: 'nt-5',
    title: 'Отчёт Microsoft',
    description: 'Сегодня после закрытия рынка',
    category: 'market',
    isRead: true,
    createdAt: '2026-07-06T10:00:00.000Z',
  },
  {
    id: 'nt-6',
    title: 'Купон по ОФЗ 26241',
    description: 'Начисление 950 ₽ через 7 дней',
    category: 'finance',
    isRead: true,
    createdAt: '2026-06-06T09:15:00.000Z',
  },
  {
    id: 'nt-7',
    title: 'Заседание ЦБ РФ',
    description: '15 июня в 15:00 мск',
    category: 'system',
    isRead: true,
    createdAt: '2026-06-05T16:20:00.000Z',
  },
  {
    id: 'nt-8',
    title: 'Новый инструмент доступен',
    description: 'IPO: TechNova — начало торгов 30 июня',
    category: 'system',
    isRead: true,
    createdAt: '2026-06-05T11:05:00.000Z',
  },
];

export const getMockNotifications = (): Notification[] => {
  return mockNotifications;
};

export const updateMockNotification = (id: string, updatedFields: Partial<Notification>): void => {
  mockNotifications = mockNotifications.map((n) => (n.id === id ? { ...n, ...updatedFields } : n));
};

export const markAllMockNotificationsAsRead = (): void => {
  mockNotifications = mockNotifications.map((n) => ({ ...n, isRead: true }));
};

export const getMockNotificationStats = (): NotificationStats => {
  const totalUnread = mockNotifications.filter((n) => !n.isRead).length;
  return { totalUnread };
};

export const addMockNotification = (
  notification: Omit<Notification, 'id' | 'isRead' | 'createdAt'>,
): void => {
  const newNotification: Notification = {
    ...notification,
    id: `nt-${Date.now()}`,
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  mockNotifications = [newNotification, ...mockNotifications];
};
