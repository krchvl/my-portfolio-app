export interface ActiveSession {
  id: string;
  device: string;
  browser: string;
  os: string;
  ip: string;
  location: string;
  lastActive?: string;
  isCurrent: boolean;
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
  notificationSettings: NotificationSettings;
  activeSessions: ActiveSession[];
}
