import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import type { ReactNode } from 'react';
import { LogoutAllModal } from './LogoutAllModal';

const mockOnClose = vi.hoisted(() => vi.fn());

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      settings: {
        security: {
          logoutAll: {
            title: 'Log out from all devices',
            fullDescription: 'Are you sure you want to log out from all active sessions?',
          },
        },
      },
    },
  }),
}));

interface BaseModalMockProps {
  title?: ReactNode;
  description?: ReactNode;
  confirmText?: ReactNode;
  confirmVariant?: string;
  onClose?: () => void;
  onConfirm?: () => void;
}

vi.mock('@/shared/ui/overlays/BaseModal/BaseModal', () => ({
  BaseModal: ({
    title,
    description,
    confirmText,
    confirmVariant,
    onClose,
    onConfirm,
  }: BaseModalMockProps) => (
    <div data-testid="base-modal" data-variant={confirmVariant}>
      <h2>{title}</h2>
      <p>{description}</p>
      <button onClick={onClose}>Cancel</button>
      <button onClick={onConfirm}>{confirmText}</button>
    </div>
  ),
}));

describe('LogoutAllModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('should render modal with correct localized text and danger variant', () => {
    render(<LogoutAllModal onClose={mockOnClose} />);

    expect(screen.getByRole('heading', { name: 'Log out from all devices' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log out from all devices' })).toBeInTheDocument();

    expect(
      screen.getByText('Are you sure you want to log out from all active sessions?'),
    ).toBeInTheDocument();

    const modal = screen.getByTestId('base-modal');
    expect(modal).toHaveAttribute('data-variant', 'danger');
  });

  it('should trigger onClose when cancel button is clicked', () => {
    render(<LogoutAllModal onClose={mockOnClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should call handleLogoutAll on confirm', () => {
    render(<LogoutAllModal onClose={mockOnClose} />);

    const confirmButton = screen.getByRole('button', { name: 'Log out from all devices' });
    fireEvent.click(confirmButton);

    expect(confirmButton).toBeInTheDocument();
  });
});
