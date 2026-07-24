import React, { forwardRef, type ReactNode, type InputHTMLAttributes } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { TopUpModal } from './TopUpModal';

const mockNotify = vi.hoisted(() => vi.fn());
const mockNotifyError = vi.hoisted(() => vi.fn());
const mockTopUpAccount = vi.hoisted(() => vi.fn());
const mockOnOpenChange = vi.hoisted(() => vi.fn());

vi.mock('@/entities/account', () => ({
  useTopUpAccountMutation: () => [mockTopUpAccount, { isLoading: false }],
}));

vi.mock('@/entities/notification', () => ({
  useNotify: () => ({
    notify: mockNotify,
    notifyError: mockNotifyError,
  }),
}));

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      shared: { unknownError: 'Unknown error occurred' },
      portfolio: {
        topUpModal: {
          title: 'Top Up Account',
          description: 'Choose top up method and specify amount',
          labels: { method: 'Method', amount: 'Amount' },
          tabs: { card: 'Card', sbp: 'SBP', accountNumber: 'Account' },
          tabDescriptions: { sbp: 'SBP info text', accountNumber: 'Account info text' },
          placeholders: { cardNumber: 'Card number', expiry: 'MM/YY', cvc: 'CVC' },
          checkboxes: { saveCard: 'Save card' },
          buttons: { cancel: 'Cancel', submit: 'Submit' },
          notifications: {
            successTitle: 'Success',
            successDesc: 'Top up {amount}',
            errorTitle: 'Error',
            errorDesc: 'Failed to top up',
          },
          validation: { checkFields: 'Please check form fields' },
          securityNote: 'Secure transaction via SSL',
        },
      },
    },
  }),
}));

vi.mock('@/shared/lib/currency', () => ({
  useCurrency: () => ({
    symbol: '$',
    format: (val: number) => `$${val}`,
    toBaseCurrency: (val: number) => val,
  }),
}));

vi.mock('@/shared/lib/api', () => ({
  isCustomError: (err: unknown): err is { error: string } =>
    typeof err === 'object' && err !== null && 'error' in err,
}));

interface BaseModalMockProps {
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  onClose?: () => void;
}

vi.mock('@/shared/ui/overlays', () => ({
  Dialog: ({ open, children }: { open: boolean; children: ReactNode }) =>
    open ? <div>{children}</div> : null,
  DialogContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  BaseModal: ({ title, description, children, footer, onClose }: BaseModalMockProps) => (
    <div data-testid="base-modal">
      <h2>{title}</h2>
      <p>{description}</p>
      <button onClick={onClose} data-testid="modal-close">
        Close
      </button>
      <div>{children}</div>
      <div>{footer}</div>
    </div>
  ),
}));

interface InputMockProps extends InputHTMLAttributes<HTMLInputElement> {
  rightIcon?: ReactNode;
  as?: React.ElementType;
  onAccept?: (value: string) => void;
  mask?: string;
  unmask?: boolean | string;
  error?: boolean | string;
}

interface ButtonMockProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  variant?: string;
  size?: string;
}

interface CheckboxMockProps {
  label?: ReactNode;
  checked?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}

vi.mock('@/shared/ui/controls', () => ({
  Button: ({
    children,
    onClick,
    type = 'button',
    isLoading,
    variant,
    size,
    ...props
  }: ButtonMockProps) => {
    void isLoading;
    void variant;
    void size;

    return (
      <button type={type} onClick={onClick} {...props}>
        {children}
      </button>
    );
  },
  Checkbox: ({ label, checked, onChange, disabled }: CheckboxMockProps) => (
    <label>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={onChange} />
      {label}
    </label>
  ),
  Input: forwardRef<HTMLInputElement, InputMockProps>(
    ({ rightIcon, onAccept, as, mask, unmask, error, ...props }, ref) => {
      void as;
      void mask;
      void unmask;
      void error;

      return (
        <div>
          <input
            ref={ref}
            {...props}
            onChange={(e) => {
              props.onChange?.(e);
              onAccept?.(e.target.value);
            }}
          />
          {rightIcon && <div data-testid="right-icon">{rightIcon}</div>}
        </div>
      );
    },
  ),
}));

interface TabsMockProps {
  value?: string;
  onValueChange?: (value: string) => void;
  children?: ReactNode;
}

interface TabsListMockProps {
  children?: ReactNode;
  activeValue?: string;
  onValueChange?: (value: string) => void;
}

interface TabsTriggerMockProps {
  value: string;
  children?: ReactNode;
  onValueChange?: (value: string) => void;
}

vi.mock('@/shared/ui/layout', () => ({
  Card: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Tabs: ({ value, onValueChange, children }: TabsMockProps) => (
    <div>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<TabsListMockProps>, {
              activeValue: value,
              onValueChange,
            })
          : child,
      )}
    </div>
  ),
  TabsList: ({ children, onValueChange }: TabsListMockProps) => (
    <div>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<TabsTriggerMockProps>, {
              onValueChange,
            })
          : child,
      )}
    </div>
  ),
  TabsTrigger: ({ value, children, onValueChange }: TabsTriggerMockProps) => (
    <button type="button" onClick={() => onValueChange?.(value)}>
      {children}
    </button>
  ),
  TabsContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock('lucide-react', () => ({
  ShieldCheck: () => <span data-testid="shield-icon" />,
  CreditCard: () => <span data-testid="card-icon" />,
  HelpCircle: () => <span data-testid="help-icon" />,
}));

describe('TopUpModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('should not render content when open is false', () => {
    render(<TopUpModal open={false} onOpenChange={mockOnOpenChange} />);

    expect(screen.queryByTestId('base-modal')).not.toBeInTheDocument();
  });

  it('should render modal content when open is true', () => {
    render(<TopUpModal open={true} onOpenChange={mockOnOpenChange} />);

    expect(screen.getByText('Top Up Account')).toBeInTheDocument();
    expect(screen.getByText('Choose top up method and specify amount')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Card number')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('MM/YY')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('CVC')).toBeInTheDocument();
    expect(screen.getByText('Secure transaction via SSL')).toBeInTheDocument();
  });

  it('should update amount when clicking preset buttons', () => {
    render(<TopUpModal open={true} onOpenChange={mockOnOpenChange} />);

    const amountInput = screen.getAllByRole('spinbutton')[0] as HTMLInputElement;
    expect(amountInput.value).toBe('10000');

    const preset500Button = screen.getByRole('button', { name: '$500' });
    fireEvent.click(preset500Button);

    expect(amountInput.value).toBe('500');
  });

  it('should allow switching tabs', () => {
    render(<TopUpModal open={true} onOpenChange={mockOnOpenChange} />);

    const sbpTabTrigger = screen.getByRole('button', { name: 'SBP' });
    fireEvent.click(sbpTabTrigger);

    expect(sbpTabTrigger).toBeInTheDocument();
  });

  it('should trigger onOpenChange with false when cancel button is clicked', () => {
    render(<TopUpModal open={true} onOpenChange={mockOnOpenChange} />);

    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    fireEvent.click(cancelButton);

    expect(mockOnOpenChange).toHaveBeenCalledWith(false);
  });

  it('should trigger onOpenChange with false when modal close button is clicked', () => {
    render(<TopUpModal open={true} onOpenChange={mockOnOpenChange} />);

    const closeButton = screen.getByTestId('modal-close');
    fireEvent.click(closeButton);

    expect(mockOnOpenChange).toHaveBeenCalledWith(false);
  });

  it('should submit form with valid card data and show notification on success', async () => {
    mockTopUpAccount.mockReturnValue({
      unwrap: () => Promise.resolve({ success: true }),
    });

    render(<TopUpModal open={true} onOpenChange={mockOnOpenChange} />);

    fireEvent.change(screen.getByPlaceholderText('Card number'), {
      target: { value: '1234567812345678' },
    });
    fireEvent.change(screen.getByPlaceholderText('MM/YY'), {
      target: { value: '12/26' },
    });
    fireEvent.change(screen.getByPlaceholderText('CVC'), {
      target: { value: '123' },
    });

    const submitButton = screen.getByRole('button', { name: 'Submit' });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockTopUpAccount).toHaveBeenCalledWith({
        method: 'card',
        amount: 10000,
        cardNumber: '1234567812345678',
        expiry: '12/26',
        cvc: '123',
        saveCard: false,
      });
      expect(mockNotify).toHaveBeenCalledWith({
        title: 'Success',
        description: 'Top up $10000',
        category: 'portfolio',
      });
      expect(mockOnOpenChange).toHaveBeenCalledWith(false);
    });
  });

  it('should display server error message on submit failure', async () => {
    mockTopUpAccount.mockReturnValue({
      unwrap: () => Promise.reject({ error: 'Card limit exceeded' }),
    });

    render(<TopUpModal open={true} onOpenChange={mockOnOpenChange} />);

    fireEvent.change(screen.getByPlaceholderText('Card number'), {
      target: { value: '1234567812345678' },
    });
    fireEvent.change(screen.getByPlaceholderText('MM/YY'), {
      target: { value: '12/26' },
    });
    fireEvent.change(screen.getByPlaceholderText('CVC'), {
      target: { value: '123' },
    });

    const submitButton = screen.getByRole('button', { name: 'Submit' });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockNotifyError).toHaveBeenCalledWith('Error', 'Failed to top up');
      expect(screen.getByText('Card limit exceeded')).toBeInTheDocument();
    });
  });
});
