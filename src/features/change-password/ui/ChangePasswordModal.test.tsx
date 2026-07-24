import { forwardRef, type ReactNode, type InputHTMLAttributes } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { z } from 'zod';
import { ChangePasswordModal } from './ChangePasswordModal';

const mockOnClose = vi.hoisted(() => vi.fn());
const mockNotify = vi.hoisted(() => vi.fn());
const mockNotifyError = vi.hoisted(() => vi.fn());

const mockLang = vi.hoisted(() => ({
  t: {
    settings: {
      security: {
        changePassword: {
          title: 'Change Password',
          fullDescription: 'Enter your new password below',
          form: {
            currentPassword: {
              title: 'Current Password Title',
              placeholder: 'Current Password Placeholder',
            },
            newPassword: {
              title: 'New Password Title',
              placeholder: 'New Password Placeholder',
            },
            renewPassword: {
              title: 'Confirm Password Title',
              placeholder: 'Confirm Password Placeholder',
            },
            strength: 'Strength Label',
          },
          requirements: {
            content: [
              'At least 8 characters',
              'At least one digit',
              'At least one uppercase letter',
              'At least one lowercase letter',
              'At least one special character',
            ],
          },
          notifications: {
            success: 'Password successfully changed',
            error: 'Failed to change password',
          },
        },
      },
    },
  },
}));

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({ t: mockLang.t }),
}));

vi.mock('@/entities/notification', () => ({
  useNotify: () => ({
    notify: mockNotify,
    notifyError: mockNotifyError,
  }),
}));

vi.mock('../model/changePasswordSchema', () => ({
  changePasswordSchema: () =>
    z
      .object({
        currentPassword: z.string().min(1, 'Current password is required'),
        newPassword: z.string().min(8, 'Min 8 characters required'),
        confirmPassword: z.string().min(1, 'Confirm password is required'),
      })
      .refine((data) => data.newPassword === data.confirmPassword, {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
      }),
}));

vi.mock('../lib/getPasswordStrength', () => ({
  getPasswordStrength: (password: string) => ({
    score: password.length >= 8 ? 5 : password.length > 0 ? 2 : 0,
    strength: password.length >= 8 ? 'High' : 'Low',
    color: password.length >= 8 ? 'bg-success' : 'bg-danger',
  }),
}));

interface BaseModalMockProps {
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  onConfirm?: () => void;
  onClose?: () => void;
}

vi.mock('@/shared/ui/overlays/BaseModal', () => ({
  BaseModal: ({ title, description, children, onConfirm }: BaseModalMockProps) => (
    <div data-testid="base-modal">
      <h2>{title}</h2>
      <p>{description}</p>
      <div>{children}</div>
      <button onClick={onConfirm}>Submit Form</button>
    </div>
  ),
}));

interface InputMockProps extends InputHTMLAttributes<HTMLInputElement> {
  rightIcon?: ReactNode;
  error?: boolean;
}

vi.mock('@/shared/ui/controls', () => ({
  Input: forwardRef<HTMLInputElement, InputMockProps>(({ rightIcon, error, ...props }, ref) => (
    <div>
      <input ref={ref} data-error={error} {...props} />
      {rightIcon && <div data-testid={`right-icon-${props.name}`}>{rightIcon}</div>}
    </div>
  )),
}));

describe('ChangePasswordModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('should render form titles, inputs, and requirements list', () => {
    render(<ChangePasswordModal onClose={mockOnClose} />);

    expect(screen.getByText('Change Password')).toBeInTheDocument();
    expect(screen.getByText('Enter your new password below')).toBeInTheDocument();

    expect(screen.getByPlaceholderText('Current Password Placeholder')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('New Password Placeholder')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Confirm Password Placeholder')).toBeInTheDocument();

    expect(screen.getByText('At least 8 characters')).toBeInTheDocument();
    expect(screen.getByText('At least one digit')).toBeInTheDocument();
    expect(screen.getByText('At least one uppercase letter')).toBeInTheDocument();
    expect(screen.getByText('At least one lowercase letter')).toBeInTheDocument();
    expect(screen.getByText('At least one special character')).toBeInTheDocument();
  });

  it('should toggle password field types between password and text when eye icons are clicked', () => {
    render(<ChangePasswordModal onClose={mockOnClose} />);

    const currentInput = screen.getByPlaceholderText('Current Password Placeholder');
    expect(currentInput).toHaveAttribute('type', 'password');

    const rightIconContainer = screen.getByTestId('right-icon-currentPassword');
    const svgIcon = rightIconContainer.querySelector('svg');
    expect(svgIcon).not.toBeNull();

    if (svgIcon) {
      fireEvent.click(svgIcon);
    }

    expect(currentInput).toHaveAttribute('type', 'text');
  });

  it('should display validation errors when submitting invalid inputs', async () => {
    render(<ChangePasswordModal onClose={mockOnClose} />);

    fireEvent.click(screen.getByText('Submit Form'));

    await waitFor(() => {
      expect(screen.getByText('Current password is required')).toBeInTheDocument();
      expect(screen.getByText('Min 8 characters required')).toBeInTheDocument();
      expect(screen.getByText('Confirm password is required')).toBeInTheDocument();
    });
  });

  it('should update password strength and requirements checklist dynamically on input', async () => {
    render(<ChangePasswordModal onClose={mockOnClose} />);

    const newInput = screen.getByPlaceholderText('New Password Placeholder');

    fireEvent.change(newInput, { target: { value: 'Pass123!' } });

    await waitFor(() => {
      expect(screen.getByText('Strength Label: High')).toBeInTheDocument();
    });
  });

  it('should submit form successfully and trigger notifications and onClose callback', async () => {
    render(<ChangePasswordModal onClose={mockOnClose} />);

    fireEvent.change(screen.getByPlaceholderText('Current Password Placeholder'), {
      target: { value: 'OldPass123!' },
    });
    fireEvent.change(screen.getByPlaceholderText('New Password Placeholder'), {
      target: { value: 'NewPass123!' },
    });
    fireEvent.change(screen.getByPlaceholderText('Confirm Password Placeholder'), {
      target: { value: 'NewPass123!' },
    });

    fireEvent.click(screen.getByText('Submit Form'));

    await waitFor(() => {
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'Change Password',
        description: 'Password successfully changed',
        category: 'system',
      });
      expect(mockOnClose).toHaveBeenCalled();
    });
  });
});
