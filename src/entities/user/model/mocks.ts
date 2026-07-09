import type { User } from '@/entities/user/model/types';
import { userImage } from '@/shared/assets/images';

export const mockUserData: User = {
  id: 'user-0',
  name: 'Иван Иванов',
  email: 'ivan@example.com',
  avatarUrl: userImage,
  notificationSettings: {
    pushEnabled: true,
    emailEnabled: true,
    dividendAlerts: true,
    priceAlerts: false,
  },
  activeSessions: [
    {
      id: 'session-1',
      device: 'MacBook Pro',
      browser: 'Chrome',
      os: 'macOS',
      ip: '192.168.1.1',
      location: 'Москва, Россия',
      lastActive: 'Сейчас',
      isCurrent: true,
    },
    {
      id: 'session-2',
      device: 'iPhone 15',
      browser: 'Safari',
      os: 'iOS',
      ip: '192.168.1.2',
      location: 'Санкт-Петербург, Россия',
      lastActive: '2 часа назад',
      isCurrent: false,
    },
    {
      id: 'session-3',
      device: 'PC Desktop',
      browser: 'Chrome',
      os: 'Windows',
      ip: '192.168.1.3',
      location: 'Казань, Россия',
      lastActive: '1 день назад',
      isCurrent: false,
    },
  ],
};

export const createUpdatedUser = (currentUser: User, updates: Partial<User> | FormData): User => {
  if (updates instanceof FormData) {
    const name = updates.get('name') as string | null;
    const email = updates.get('email') as string | null;
    const avatarFile = updates.get('avatar') as File | null;

    return {
      ...currentUser,
      ...(name && { name }),
      ...(email && { email }),
      ...(avatarFile && avatarFile.size > 0 && { avatarUrl: URL.createObjectURL(avatarFile) }),
    };
  }

  return {
    ...currentUser,
    ...updates,
  };
};
