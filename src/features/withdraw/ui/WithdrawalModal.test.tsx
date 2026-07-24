import { render, screen, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { z } from 'zod';

import { useGetAccountsQuery, useWithdrawAccountMutation } from '@/entities/account';
import { useNotify } from '@/entities/notification';
import { useCurrency } from '@/shared/lib/currency';
import { useLang } from '@/shared/lib/localization';
import { WithdrawalModal } from './WithdrawalModal';

afterEach(() => {
  cleanup();
});

const mockDictionary = vi.hoisted(() => ({
  portfolio: {
    withdrawModal: {
      title: 'Withdraw Funds',
      description: 'Enter details',
      labels: { methodTo: 'Withdraw Method', amount: 'Amount' },
      tabs: { card: 'Card', sbp: 'SBP', accountNumber: 'Account Number' },
      placeholders: { cardNumber: '0000 0000 0000 0000', expiry: 'MM/YY', cvc: 'CVC' },
      checkboxes: { saveCard: 'Save Card' },
      tabDescriptions: { accountNumber: 'Account transfer takes up to 3 days' },
      buttons: { cancel: 'Cancel', submit: 'Withdraw', all: 'All' },
      info: { commission: 'Commission', willGet: 'You will get', timing: 'Instant' },
      securityNote: 'Secure transfer',
      validation: {
        amountMinCommission: 'Amount must be greater than commission',
        checkFields: 'Check fields',
        invalidCode: 'Invalid code',
      },
      notifications: {
        successTitle: 'Success',
        successDesc: 'Withdrawn {amount}',
        errorTitle: 'Error',
        errorDesc: 'Withdrawal error',
      },
      verification: {
        selectMethodTitle: 'Select Verification Method',
        selectMethodDesc: 'Choose method',
        pinTitle: 'PIN Code',
        pinDesc: '6 digit PIN',
        twoFactorTitle: '2FA',
        twoFactorDesc: 'Authenticator App',
        enterPinTitle: 'Enter PIN Code',
        enterPinDesc: 'Enter 6 digit PIN',
        enter2faTitle: 'Enter 2FA Code',
        enter2faDesc: 'Enter 6 digit code',
        lastAttempt: 'Last attempt',
        attemptsLeft: 'Attempts left:',
      },
      rejected: { descSub: 'Operation rejected' },
    },
  },
  shared: {
    form: { continue: 'Continue', confirm: 'Confirm' },
    unknownError: 'Unknown error',
  },
}));

vi.mock('@/entities/account', () => ({
  useGetAccountsQuery: vi.fn(),
  useWithdrawAccountMutation: vi.fn(),
}));

vi.mock('@/entities/notification', () => ({
  useNotify: vi.fn(),
}));

// Важно: оборачиваем useLang в vi.fn(), чтобы vi.mocked() мог вызывать mockReturnValue
vi.mock('@/shared/lib/localization', () => ({
  useLang: vi.fn(),
}));

vi.mock('@/shared/lib/currency', () => ({
  useCurrency: vi.fn(),
}));

vi.mock('@/shared/lib/api', () => ({
  isCustomError: vi.fn((err: unknown): err is { error: string } =>
    Boolean(err && typeof err === 'object' && 'error' in err),
  ),
}));

vi.mock('../model/filterSchema', () => ({
  withdrawSchema: () => z.object({}).passthrough(),
}));

interface BaseModalProps {
  children: React.ReactNode;
  title: string;
  footer?: React.ReactNode;
}

vi.mock('@/shared/ui/overlays', () => ({
  Dialog: ({ children, open }: { children: React.ReactNode; open: boolean }) =>
    open ? <div>{children}</div> : null,
  DialogContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  BaseModal: ({ children, title, footer }: BaseModalProps) => (
    <div>
      <h2>{title}</h2>
      {children}
      {footer}
    </div>
  ),
}));

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'label'> {
  label: React.ReactNode;
}

vi.mock('@/shared/ui/controls', () => ({
  Button: ({
    children,
    onClick,
    disabled,
    type = 'button',
    ...rest
  }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button type={type} onClick={onClick} disabled={disabled} {...rest}>
      {children}
    </button>
  ),
  Input: React.forwardRef<HTMLInputElement, InputProps>(
    (
      {
        value,
        onChange,
        placeholder,
        error,
        disabled,
        type = 'text',
        className,
        readOnly,
        ...rest
      },
      ref,
    ) => (
      <input
        ref={ref}
        type={type}
        {...(value !== undefined ? { value } : {})}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        className={className}
        data-error={error ? 'true' : 'false'}
        {...rest}
      />
    ),
  ),
  Select: React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
    ({ children, onChange, value, disabled, ...rest }, ref) => (
      <select
        ref={ref}
        {...(value !== undefined ? { value } : {})}
        onChange={onChange}
        disabled={disabled}
        {...rest}
      >
        {children}
      </select>
    ),
  ),
  Checkbox: React.forwardRef<HTMLInputElement, CheckboxProps>(
    ({ label, checked, onChange, disabled, ...rest }, ref) => (
      <label>
        <input
          ref={ref}
          type="checkbox"
          {...(checked !== undefined ? { checked } : {})}
          onChange={onChange}
          disabled={disabled}
          {...rest}
        />
        {label}
      </label>
    ),
  ),
}));

interface TabsProps {
  children: React.ReactNode;
  value: string;
  onValueChange: (val: string) => void;
}

interface TabsTriggerProps {
  value: string;
  children: React.ReactNode;
}

interface TabsContentProps {
  value: string;
  children: React.ReactNode;
}

vi.mock('@/shared/ui/layout', () => ({
  Card: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
    <div onClick={onClick}>{children}</div>
  ),
  Tabs: ({ children, value, onValueChange }: TabsProps) => (
    <div
      data-tabs-value={value}
      onClick={(e: React.MouseEvent<HTMLDivElement>) => {
        const target = e.target as HTMLElement;
        const tabTrigger = target.closest('[data-tab-trigger]');
        if (tabTrigger) {
          onValueChange(tabTrigger.getAttribute('data-tab-trigger') || '');
        }
      }}
    >
      {children}
    </div>
  ),
  TabsList: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  TabsTrigger: ({ value, children }: TabsTriggerProps) => (
    <button type="button" data-tab-trigger={value}>
      {children}
    </button>
  ),
  TabsContent: ({ value, children }: TabsContentProps) => (
    <div data-tab-content={value}>{children}</div>
  ),
}));

interface IMaskInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onAccept'> {
  onAccept?: (value: string, mask: null, e?: React.ChangeEvent<HTMLInputElement>) => void;
}

vi.mock('react-imask', () => ({
  IMaskInput: React.forwardRef<HTMLInputElement, IMaskInputProps>(
    (
      { value, onAccept, onChange, placeholder, type = 'text', disabled, readOnly, ...rest },
      ref,
    ) => (
      <input
        ref={ref}
        type={type}
        {...(value !== undefined ? { value } : {})}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          onChange?.(e);
          onAccept?.(e.target.value, null, e);
        }}
        {...rest}
      />
    ),
  ),
}));

describe('WithdrawalModal', () => {
  const mockNotify = vi.fn();
  const mockNotifyError = vi.fn();
  const mockWithdrawAccount = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useNotify).mockReturnValue({
      notify: mockNotify,
      notifyError: mockNotifyError,
    });

    vi.mocked(useLang).mockReturnValue({
      t: mockDictionary,
      lang: 'ru',
    } as unknown as ReturnType<typeof useLang>);

    vi.mocked(useCurrency).mockReturnValue({
      currency: 'RUB',
      format: (val: number) => `${val} ₽`,
      symbol: '₽',
      toActiveCurrency: (val: number) => val,
      toBaseCurrency: (val: number) => val,
    } as unknown as ReturnType<typeof useCurrency>);

    vi.mocked(useGetAccountsQuery).mockReturnValue({
      data: [{ id: 'acc-1', type: 'regular', balance: 50000, currency: 'RUB' }],
      isLoading: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetAccountsQuery>);

    vi.mocked(useWithdrawAccountMutation).mockReturnValue([
      mockWithdrawAccount,
      { isLoading: false },
    ] as unknown as ReturnType<typeof useWithdrawAccountMutation>);
  });

  it('does not render content when open is false', () => {
    render(<WithdrawalModal onOpenChange={vi.fn()} open={false} />);
    expect(screen.queryByText('Withdraw Funds')).not.toBeInTheDocument();
  });

  it('renders correctly when open is true', () => {
    render(<WithdrawalModal onOpenChange={vi.fn()} open={true} />);
    expect(screen.getByText('Withdraw Funds')).toBeInTheDocument();
  });

  it('updates amount when preset button or "All" button is clicked', async () => {
    const user = userEvent.setup();
    render(<WithdrawalModal onOpenChange={vi.fn()} open={true} />);

    const preset500 = screen.getByRole('button', { name: '500 ₽' });
    await user.click(preset500);
    expect(screen.getByDisplayValue('500')).toBeInTheDocument();

    const allBtn = screen.getByRole('button', { name: 'All' });
    await user.click(allBtn);

    expect(screen.getByDisplayValue('50000')).toBeInTheDocument();
  });

  it('switches tabs and recalculates commission correctly', async () => {
    const user = userEvent.setup();
    render(<WithdrawalModal onOpenChange={vi.fn()} open={true} />);

    const sbpTab = screen.getByRole('button', { name: 'SBP' });
    await user.click(sbpTab);

    expect(screen.getByPlaceholderText('+7 (999) 000-00-00')).toBeInTheDocument();
    expect(screen.getByText('0 ₽')).toBeInTheDocument();
  });

  it('handles direct successful withdrawal submit', async () => {
    const user = userEvent.setup();
    mockWithdrawAccount.mockReturnValue({
      unwrap: () => Promise.resolve({ status: 'SUCCESS' }),
    });

    render(<WithdrawalModal onOpenChange={vi.fn()} open={true} />);

    const submitBtn = screen.getByRole('button', { name: 'Withdraw' });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(mockWithdrawAccount).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 25000,
          method: 'card',
        }),
      );
      expect(mockNotify).toHaveBeenCalled();
    });
  });

  it('navigates to security selection step on verification requirement', async () => {
    const user = userEvent.setup();
    mockWithdrawAccount.mockReturnValue({
      unwrap: () =>
        Promise.resolve({
          status: 'REQUIRES_VERIFICATION',
          challengeId: 'ch-123',
          attemptsLeft: 3,
        }),
    });

    render(<WithdrawalModal open={true} onOpenChange={vi.fn()} />);

    const submitBtn = screen.getByRole('button', { name: 'Withdraw' });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText('Select Verification Method')).toBeInTheDocument();
    });
  });

  it('completes verification step flow with PIN entry', async () => {
    const user = userEvent.setup();
    mockWithdrawAccount
      .mockReturnValueOnce({
        unwrap: () =>
          Promise.resolve({
            status: 'REQUIRES_VERIFICATION',
            challengeId: 'ch-123',
            attemptsLeft: 3,
          }),
      })
      .mockReturnValueOnce({
        unwrap: () => Promise.resolve({ status: 'SUCCESS' }),
      });

    render(<WithdrawalModal open={true} onOpenChange={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Withdraw' }));

    await waitFor(() => {
      expect(screen.getByText('Select Verification Method')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Continue' }));

    await waitFor(() => {
      expect(screen.getByText('Enter PIN Code')).toBeInTheDocument();
    });

    const pinInput = screen.getByPlaceholderText('••••••');
    await user.type(pinInput, '123456');

    await user.click(screen.getByRole('button', { name: 'Confirm' }));

    await waitFor(() => {
      expect(mockWithdrawAccount).toHaveBeenLastCalledWith(
        expect.objectContaining({
          challengeId: 'ch-123',
          authMethod: 'pin',
          code: '123456',
        }),
      );
      expect(mockNotify).toHaveBeenCalled();
    });
  });

  it('handles invalid verification code and shows remaining attempts error', async () => {
    const user = userEvent.setup();
    mockWithdrawAccount
      .mockReturnValueOnce({
        unwrap: () =>
          Promise.resolve({
            status: 'REQUIRES_VERIFICATION',
            challengeId: 'ch-123',
            attemptsLeft: 3,
          }),
      })
      .mockReturnValueOnce({
        unwrap: () =>
          Promise.resolve({
            status: 'INVALID_CODE',
            attemptsLeft: 2,
            message: 'Wrong PIN',
          }),
      });

    render(<WithdrawalModal open={true} onOpenChange={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Withdraw' }));
    await waitFor(() => screen.getByText('Select Verification Method'));

    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await waitFor(() => screen.getByText('Enter PIN Code'));

    await user.type(screen.getByPlaceholderText('••••••'), '000000');
    await user.click(screen.getByRole('button', { name: 'Confirm' }));

    await waitFor(() => {
      expect(screen.getByText('Wrong PIN')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
    });
  });

  it('resets flow and triggers error notification on max failed attempts', async () => {
    const user = userEvent.setup();
    mockWithdrawAccount
      .mockReturnValueOnce({
        unwrap: () =>
          Promise.resolve({
            status: 'REQUIRES_VERIFICATION',
            challengeId: 'ch-123',
            attemptsLeft: 1,
          }),
      })
      .mockReturnValueOnce({
        unwrap: () =>
          Promise.resolve({
            status: 'INVALID_CODE',
            attemptsLeft: 0,
          }),
      });

    render(<WithdrawalModal open={true} onOpenChange={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Withdraw' }));
    await waitFor(() => screen.getByText('Select Verification Method'));

    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await waitFor(() => screen.getByText('Enter PIN Code'));

    await user.type(screen.getByPlaceholderText('••••••'), '000000');
    await user.click(screen.getByRole('button', { name: 'Confirm' }));

    await waitFor(() => {
      expect(mockNotifyError).toHaveBeenCalled();
      expect(screen.getByText('Withdraw Funds')).toBeInTheDocument();
    });
  });
});
