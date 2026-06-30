export interface UserPreferences {
  interfaceLanguage: 'ru' | 'en';
  primaryCurrency: 'RUB' | 'USD' | 'EUR';
  timeZone: string;
  dateFormat: string;
}

export interface NotificationSettings {
  pushEnabled: boolean;
  emailEnabled: boolean;
  dividendAlerts: boolean;
  priceAlerts: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  preferences: UserPreferences;
  notificationSettings: NotificationSettings;
}
