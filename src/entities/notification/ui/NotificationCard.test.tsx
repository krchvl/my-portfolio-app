import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { NotificationCard } from './NotificationCard';
import type { Notification } from '../model/types';

const mockNavigate = vi.hoisted(() => vi.fn());

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({ t: (key: string) => key }),
}));

vi.mock('../lib/getNotificationStyles', () => ({
  getNotificationStyles: () => ({
    icon: () => <svg data-testid="notification-icon" />,
  }),
}));

vi.mock('@/entities/asset', () => ({
  AssetAvatar: () => <div data-testid="asset-avatar" />,
}));

const baseNotification: Notification = {
  id: 'notif-123',
  title: 'Test Notification',
  description: 'Test description text',
  category: 'system',
  isRead: false,
  createdAt: '2026-07-23T14:30:00Z',
};

describe('NotificationCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('should render notification title and description', () => {
    render(<NotificationCard notification={baseNotification} />);

    expect(screen.getByText('Test Notification')).toBeInTheDocument();
    expect(screen.getByText('Test description text')).toBeInTheDocument();
    expect(screen.getByTestId('notification-icon')).toBeInTheDocument();
  });

  it('should render unread indicator dot when isRead is false', () => {
    const { container } = render(<NotificationCard notification={baseNotification} />);

    const unreadDot = container.querySelector('.animate-pulse');
    expect(unreadDot).toBeInTheDocument();
  });

  it('should not render unread indicator dot when isRead is true', () => {
    const readNotification: Notification = { ...baseNotification, isRead: true };
    const { container } = render(<NotificationCard notification={readNotification} />);

    const unreadDot = container.querySelector('.animate-pulse');
    expect(unreadDot).not.toBeInTheDocument();
  });

  it('should render AssetAvatar when categoryAsset and iconUrl are present', () => {
    const notificationWithAsset: Notification = {
      ...baseNotification,
      categoryAsset: 'bonds',
      iconUrl: 'https://example.com/icon.png',
    };

    render(<NotificationCard notification={notificationWithAsset} />);

    expect(screen.getByTestId('asset-avatar')).toBeInTheDocument();
  });

  it('should not render AssetAvatar when categoryAsset or iconUrl is missing', () => {
    render(<NotificationCard notification={baseNotification} />);

    expect(screen.queryByTestId('asset-avatar')).not.toBeInTheDocument();
  });

  it('should call onRead and navigate to asset page on click when unread and assetId exists', async () => {
    const onReadMock = vi.fn();
    const notificationWithAsset: Notification = {
      ...baseNotification,
      assetId: 'asset-789',
    };

    render(<NotificationCard notification={notificationWithAsset} onRead={onReadMock} />);

    fireEvent.click(screen.getByText('Test Notification'));

    expect(onReadMock).toHaveBeenCalledWith('notif-123');

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/portfolio/asset-789');
    });
  });

  it('should call onRead but not navigate when assetId is missing', async () => {
    const onReadMock = vi.fn();

    render(<NotificationCard notification={baseNotification} onRead={onReadMock} />);

    fireEvent.click(screen.getByText('Test Notification'));

    expect(onReadMock).toHaveBeenCalledWith('notif-123');

    await waitFor(() => {
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  it('should do nothing on click when notification is already read', async () => {
    const onReadMock = vi.fn();
    const readNotification: Notification = {
      ...baseNotification,
      isRead: true,
      assetId: 'asset-789',
    };

    render(<NotificationCard notification={readNotification} onRead={onReadMock} />);

    fireEvent.click(screen.getByText('Test Notification'));

    expect(onReadMock).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
