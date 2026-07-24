import { forwardRef, type ReactNode, type InputHTMLAttributes } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { z } from 'zod';
import { ChangePinModal } from './ChangePinModal';

const mockOnClose = vi.hoisted(() => vi.fn());
const mockNotify = vi.hoisted(() => vi.fn());
const mockNotifyError = vi.hoisted(() => vi.fn());

const { defaultTranslations, mockLang } = vi.hoisted(() => {
  const translations = {
    settings: {
      security: {
        changePin: {
          title: 'Change PIN',
          fullDescription: 'Enter your new PIN code below',
          form: {
            currentPin: { title: 'Current PIN' },
            newPin: { title: 'New PIN' },
            renewPin: { title: 'Confirm PIN' },
          },
          requirements: {
            title: 'PIN Requirements',
            content: ['From 4 to 6 digits', 'Not simple or sequential'],
          },
          notifications: {
            success: 'PIN changed successfully',
            error: 'Failed to change PIN',
          },
        },
      },
    },
  };

  return {
    defaultTranslations: translations,
    mockLang: {
      t: JSON.parse(JSON.stringify(translations)),
    },
  };
});

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({ t: mockLang.t }),
}));

vi.mock('@/entities/notification', () => ({
  useNotify: () => ({
    notify: mockNotify,
    notifyError: mockNotifyError,
  }),
}));

vi.mock('../model/changePinSchema', () => ({
  changePinSchema: () =>
    z
      .object({
        currentPin: z.string().min(1, 'Current PIN is required'),
        newPin: z.string().min(4, 'Min 4 digits required'),
        confirmPin: z.string().min(1, 'Confirm PIN is required'),
      })
      .refine((data) => data.newPin === data.confirmPin, {
        message: 'PINs do not match',
        path: ['confirmPin'],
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

describe('ChangePinModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLang.t = JSON.parse(JSON.stringify(defaultTranslations));
  });

  afterEach(() => {
    cleanup();
  });

  it('should render modal header, input fields, and requirements block', () => {
    render(<ChangePinModal onClose={mockOnClose} />);

    expect(screen.getByText('Change PIN')).toBeInTheDocument();
    expect(screen.getByText('Enter your new PIN code below')).toBeInTheDocument();

    expect(screen.getByText('Current PIN')).toBeInTheDocument();
    expect(screen.getByText('New PIN')).toBeInTheDocument();
    expect(screen.getByText('Confirm PIN')).toBeInTheDocument();

    expect(screen.getByText('PIN Requirements')).toBeInTheDocument();
    expect(screen.getByText('From 4 to 6 digits')).toBeInTheDocument();
    expect(screen.getByText('Not simple or sequential')).toBeInTheDocument();
  });

  it('should toggle input visibility for all inputs when clicking eye icon', () => {
    render(<ChangePinModal onClose={mockOnClose} />);

    const inputs = screen.getAllByPlaceholderText('• • • • • •');

    expect(inputs[0]).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByTestId('right-icon-currentPin').querySelector('svg')!);
    expect(inputs[0]).toHaveAttribute('type', 'text');
    fireEvent.click(screen.getByTestId('right-icon-currentPin').querySelector('svg')!);
    expect(inputs[0]).toHaveAttribute('type', 'password');

    expect(inputs[1]).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByTestId('right-icon-newPin').querySelector('svg')!);
    expect(inputs[1]).toHaveAttribute('type', 'text');

    expect(inputs[2]).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByTestId('right-icon-confirmPin').querySelector('svg')!);
    expect(inputs[2]).toHaveAttribute('type', 'text');
  });

  it('should update requirements UI dynamically based on newPin input validity', async () => {
    render(<ChangePinModal onClose={mockOnClose} />);
    const newPinInput = screen.getAllByPlaceholderText('• • • • • •')[1];

    const getLengthReq = () => screen.getByText('From 4 to 6 digits').closest('div');
    const getCompReq = () => screen.getByText('Not simple or sequential').closest('div');

    expect(getLengthReq()).toHaveClass('text-foreground-muted');
    expect(getCompReq()).toHaveClass('text-foreground-muted');

    fireEvent.change(newPinInput, { target: { value: 'ab' } });
    await waitFor(() => {
      expect(getLengthReq()).toHaveClass('text-warning');
      expect(getCompReq()).toHaveClass('text-warning');
    });

    fireEvent.change(newPinInput, { target: { value: '1111' } });
    await waitFor(() => {
      expect(getLengthReq()).toHaveClass('text-success');
      expect(getCompReq()).toHaveClass('text-warning');
    });

    fireEvent.change(newPinInput, { target: { value: '1234' } });
    await waitFor(() => {
      expect(getLengthReq()).toHaveClass('text-success');
      expect(getCompReq()).toHaveClass('text-warning');
    });

    fireEvent.change(newPinInput, { target: { value: '5829' } });
    await waitFor(() => {
      expect(getLengthReq()).toHaveClass('text-success');
      expect(getCompReq()).toHaveClass('text-success');
    });
  });

  it('should display validation error messages on invalid form submit', async () => {
    render(<ChangePinModal onClose={mockOnClose} />);

    fireEvent.click(screen.getByText('Submit Form'));

    await waitFor(() => {
      expect(screen.getByText('Current PIN is required')).toBeInTheDocument();
      expect(screen.getByText('Min 4 digits required')).toBeInTheDocument();
      expect(screen.getByText('Confirm PIN is required')).toBeInTheDocument();
    });
  });

  it('should submit form successfully, invoke notify, and call onClose', async () => {
    render(<ChangePinModal onClose={mockOnClose} />);

    const inputs = screen.getAllByPlaceholderText('• • • • • •');

    fireEvent.change(inputs[0], { target: { value: '1234' } });
    fireEvent.change(inputs[1], { target: { value: '5829' } });
    fireEvent.change(inputs[2], { target: { value: '5829' } });

    fireEvent.click(screen.getByText('Submit Form'));

    await waitFor(() => {
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'Change PIN',
        description: 'PIN changed successfully',
        category: 'system',
      });
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it('should handle submission errors and display error notification', async () => {
    mockNotify.mockImplementationOnce(() => {
      throw new Error('Test Error');
    });

    render(<ChangePinModal onClose={mockOnClose} />);
    const inputs = screen.getAllByPlaceholderText('• • • • • •');

    fireEvent.change(inputs[0], { target: { value: '1234' } });
    fireEvent.change(inputs[1], { target: { value: '5829' } });
    fireEvent.change(inputs[2], { target: { value: '5829' } });

    fireEvent.click(screen.getByText('Submit Form'));

    await waitFor(() => {
      expect(mockNotifyError).toHaveBeenCalledWith('Change PIN', 'Failed to change PIN');
    });
  });

  it('should use fallback notifications if translation is missing', async () => {
    mockLang.t.settings.security.changePin.notifications = undefined;

    render(<ChangePinModal onClose={mockOnClose} />);
    const inputs = screen.getAllByPlaceholderText('• • • • • •');

    fireEvent.change(inputs[0], { target: { value: '1234' } });
    fireEvent.change(inputs[1], { target: { value: '5829' } });
    fireEvent.change(inputs[2], { target: { value: '5829' } });

    fireEvent.click(screen.getByText('Submit Form'));

    await waitFor(() => {
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'Change PIN',
        description: 'Вы успешно изменили Ваш PIN-код',
        category: 'system',
      });
    });

    mockNotify.mockImplementationOnce(() => {
      throw new Error('Test Error');
    });

    fireEvent.click(screen.getByText('Submit Form'));

    await waitFor(() => {
      expect(mockNotifyError).toHaveBeenCalledWith(
        'Change PIN',
        'Произошла ошибка при изменении PIN-кода',
      );
    });
  });
});
