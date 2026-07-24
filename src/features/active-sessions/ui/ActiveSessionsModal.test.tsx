import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import type { ReactNode, ButtonHTMLAttributes } from 'react';
import { ActiveSessionsModal } from './ActiveSessionsModal';

const mockClose = vi.hoisted(() => vi.fn());
const mockNotify = vi.hoisted(() => vi.fn());
const mockNotifyError = vi.hoisted(() => vi.fn());
const mockFormatDateRelative = vi.hoisted(() => vi.fn((date: string) => `relative-${date}`));
const mockTerminateSession = vi.hoisted(() => vi.fn());
const mockTerminateAllSessions = vi.hoisted(() => vi.fn());

interface ActiveSessionMock {
  id: string;
  isCurrent: boolean;
  browser: string;
  os: string;
  location?: string;
  ip?: string;
  lastActive?: string;
}

interface MockUser {
  activeSessions?: ActiveSessionMock[];
}

let mockUser: MockUser | null = null;

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      settings: {
        security: {
          activeSessions: {
            title: 'Active Sessions',
            fullDescription: 'Full Description',
            currentSession: 'Current Session',
            otherSession: 'Other Sessions',
            now: 'Now',
            noData: 'No current session data',
            noOtherSessions: 'No other active sessions',
            terminate: 'Terminate',
            notifications: {
              success: 'Session terminated',
              error: 'Error terminating session',
            },
          },
          logoutAll: {
            title: 'Terminate All',
            notifications: {
              success: 'All sessions terminated',
              error: 'Error terminating all sessions',
            },
          },
        },
      },
      shared: {
        form: {
          cancel: 'Cancel',
        },
      },
    },
  }),
}));

vi.mock('@/entities/notification', () => ({
  useNotify: () => ({
    notify: mockNotify,
    notifyError: mockNotifyError,
  }),
}));

vi.mock('@/shared/lib/timezone', () => ({
  useTimeZone: () => ({
    formatDateRelative: mockFormatDateRelative,
  }),
}));

vi.mock('@/entities/user', () => ({
  useGetUserProfileQuery: () => ({ data: mockUser }),
  useTerminateSessionMutation: () => [mockTerminateSession],
  useTerminateAllSessionsMutation: () => [mockTerminateAllSessions],
}));

interface BaseModalMockProps {
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
}

vi.mock('@/shared/ui/overlays/BaseModal', () => ({
  BaseModal: ({ title, description, children, footer }: BaseModalMockProps) => (
    <div data-testid="base-modal">
      <h2>{title}</h2>
      <p>{description}</p>
      <div>{children}</div>
      <div>{footer}</div>
    </div>
  ),
}));

interface ButtonMockProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
  variant?: string;
}

vi.mock('@/shared/ui/controls', () => ({
  Button: ({ children, onClick, ...props }: ButtonMockProps) => (
    <button onClick={onClick} {...props}>
      {children}
    </button>
  ),
}));

describe('ActiveSessionsModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUser = null;
  });

  afterEach(() => {
    cleanup();
  });

  it('should render current and other sessions correctly', () => {
    mockUser = {
      activeSessions: [
        {
          id: 'sess-1',
          isCurrent: true,
          browser: 'Chrome',
          os: 'macOS',
          location: 'Moscow',
          ip: '127.0.0.1',
        },
        {
          id: 'sess-2',
          isCurrent: false,
          browser: 'Safari',
          os: 'iOS',
          location: 'London',
          ip: '192.168.1.1',
          lastActive: '2026-07-23T10:00:00Z',
        },
      ],
    };

    render(<ActiveSessionsModal onClose={mockClose} />);

    expect(screen.getByText('Active Sessions')).toBeInTheDocument();
    expect(screen.getByText('Full Description')).toBeInTheDocument();
    expect(screen.getByText('Chrome, macOS')).toBeInTheDocument();
    expect(screen.getByText('Moscow • 127.0.0.1')).toBeInTheDocument();
    expect(screen.getByText('Safari, iOS')).toBeInTheDocument();
    expect(screen.getByText('London • 192.168.1.1')).toBeInTheDocument();
    expect(screen.getByText('relative-2026-07-23T10:00:00Z')).toBeInTheDocument();
    expect(screen.getByText('Terminate All')).toBeInTheDocument();
  });

  it('should render empty state messages when sessions are empty', () => {
    mockUser = { activeSessions: [] };

    render(<ActiveSessionsModal onClose={mockClose} />);

    expect(screen.getByText('No current session data')).toBeInTheDocument();
    expect(screen.getByText('No other active sessions')).toBeInTheDocument();
    expect(screen.queryByText('Terminate All')).not.toBeInTheDocument();
  });

  it('should terminate all sessions successfully on logout all button click', async () => {
    mockUser = {
      activeSessions: [
        { id: 'sess-1', isCurrent: true, browser: 'Chrome', os: 'macOS' },
        { id: 'sess-2', isCurrent: false, browser: 'Safari', os: 'iOS' },
      ],
    };

    mockTerminateAllSessions.mockReturnValue({
      unwrap: () => Promise.resolve(),
    });

    render(<ActiveSessionsModal onClose={mockClose} />);

    fireEvent.click(screen.getByText('Terminate All'));

    expect(mockTerminateAllSessions).toHaveBeenCalled();

    await waitFor(() => {
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'Active Sessions',
        description: 'All sessions terminated',
        category: 'system',
      });
    });
  });

  it('should call notifyError when terminate all sessions fails', async () => {
    mockUser = {
      activeSessions: [
        { id: 'sess-1', isCurrent: true, browser: 'Chrome', os: 'macOS' },
        { id: 'sess-2', isCurrent: false, browser: 'Safari', os: 'iOS' },
      ],
    };

    mockTerminateAllSessions.mockReturnValue({
      unwrap: () => Promise.reject(new Error('Failed')),
    });

    render(<ActiveSessionsModal onClose={mockClose} />);

    fireEvent.click(screen.getByText('Terminate All'));

    await waitFor(() => {
      expect(mockNotifyError).toHaveBeenCalledWith(
        'Active Sessions',
        'Error terminating all sessions',
      );
    });
  });

  it('should terminate a single session successfully', async () => {
    mockUser = {
      activeSessions: [
        { id: 'sess-1', isCurrent: true, browser: 'Chrome', os: 'macOS' },
        { id: 'sess-2', isCurrent: false, browser: 'Safari', os: 'iOS' },
      ],
    };

    mockTerminateSession.mockReturnValue({
      unwrap: () => Promise.resolve(),
    });

    render(<ActiveSessionsModal onClose={mockClose} />);

    fireEvent.click(screen.getByText('Terminate'));

    expect(mockTerminateSession).toHaveBeenCalledWith('sess-2');

    await waitFor(() => {
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'Active Sessions',
        description: 'Session terminated: Safari (iOS)',
        category: 'system',
      });
    });
  });

  it('should call notifyError when single session termination fails', async () => {
    mockUser = {
      activeSessions: [
        { id: 'sess-1', isCurrent: true, browser: 'Chrome', os: 'macOS' },
        { id: 'sess-2', isCurrent: false, browser: 'Safari', os: 'iOS' },
      ],
    };

    mockTerminateSession.mockReturnValue({
      unwrap: () => Promise.reject(new Error('Failed')),
    });

    render(<ActiveSessionsModal onClose={mockClose} />);

    fireEvent.click(screen.getByText('Terminate'));

    await waitFor(() => {
      expect(mockNotifyError).toHaveBeenCalledWith('Active Sessions', 'Error terminating session');
    });
  });

  it('should call onClose when cancel button is clicked', () => {
    render(<ActiveSessionsModal onClose={mockClose} />);

    fireEvent.click(screen.getByText('Cancel'));

    expect(mockClose).toHaveBeenCalled();
  });
});
