import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TransferModal } from './TransferModal';

const mockTransferFunds = vi.fn();
const mockNotify = vi.fn();
const mockNotifyError = vi.fn();
const mockIsCustomError = vi.fn();

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      portfolio: {
        transferModal: {
          title: 'Transfer Funds',
          subtitle: 'Transfer funds between accounts',
          from: 'From Account',
          to: 'To Account',
          amount: 'Amount',
          available: 'Available',
          action: 'Transfer',
          infoText: 'Instant transfer between your accounts',
          validation: {
            minAmount: 'Min amount is greater than 0',
            sameAccount: 'Cannot transfer to the same account',
            insufficientFunds: 'Not enough funds',
          },
        },
      },
      dashboard: {
        investmentAccount: 'Investment Account',
        regularAccount: 'Regular Account',
      },
      shared: {
        form: { cancel: 'Cancel', success: 'Success' },
        all: 'All',
        unknownError: 'Unknown error',
      },
    },
  }),
}));

vi.mock('@/shared/lib/currency', () => ({
  useCurrency: () => ({
    format: (val: number) => `$${val}`,
    symbol: '$',
    toActiveCurrency: (val: number) => val,
    toBaseCurrency: (val: number) => val,
  }),
}));

vi.mock('@/entities/notification', () => ({
  useNotify: () => ({
    notify: mockNotify,
    notifyError: mockNotifyError,
  }),
}));

vi.mock('@/shared/lib/api', () => ({
  isCustomError: (err: unknown) => mockIsCustomError(err),
}));

vi.mock('@/entities/account', () => ({
  useGetAccountsQuery: () => ({
    data: [
      { id: 'acc1', type: 'regular', balance: 1000 },
      { id: 'acc2', type: 'investment', balance: 500 },
    ],
    isLoading: false,
    isSuccess: true,
  }),
  useTransferFundsMutation: () => [mockTransferFunds, { isLoading: false }],
}));

vi.mock('lucide-react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('lucide-react')>();
  return {
    ...actual,
    ArrowUpDown: (props: React.SVGProps<SVGSVGElement>) => (
      <svg data-testid="swap-icon" {...props} />
    ),
    Info: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="info-icon" {...props} />,
    X: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="x-icon" {...props} />,
  };
});

describe('TransferModal', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders modal content correctly', () => {
    render(<TransferModal open={true} onOpenChange={vi.fn()} />);

    expect(screen.getByText('Transfer Funds')).toBeInTheDocument();
    expect(screen.getByText('From Account')).toBeInTheDocument();
    expect(screen.getByText('To Account')).toBeInTheDocument();

    const accountOptions = screen.getAllByText('Regular Account — $1000');
    expect(accountOptions.length).toBeGreaterThan(0);
    expect(accountOptions[0]).toBeInTheDocument();
  });

  it('allows entering an amount', async () => {
    const user = userEvent.setup();
    render(<TransferModal open={true} onOpenChange={vi.fn()} />);

    const amountInput = screen.getByRole('spinbutton');
    await user.clear(amountInput);
    await user.type(amountInput, '150');

    expect(amountInput).toHaveValue(150);
  });

  it('calculates amount correctly when percentage preset is clicked', async () => {
    const user = userEvent.setup();
    render(<TransferModal open={true} onOpenChange={vi.fn()} />);

    const fiftyPercentButton = screen.getByRole('button', { name: '50%' });
    await user.click(fiftyPercentButton);

    const amountInput = screen.getByRole('spinbutton');
    expect(amountInput).toHaveValue(500);
  });

  it('calculates full amount correctly when "All" preset is clicked', async () => {
    const user = userEvent.setup();
    render(<TransferModal open={true} onOpenChange={vi.fn()} />);

    const allButton = screen.getByRole('button', { name: 'All' });
    await user.click(allButton);

    const amountInput = screen.getByRole('spinbutton');
    expect(amountInput).toHaveValue(1000);
  });

  it('swaps from and to accounts when swap button is clicked', async () => {
    const user = userEvent.setup();
    render(<TransferModal open={true} onOpenChange={vi.fn()} />);

    const selects = screen.getAllByRole('combobox');
    expect(selects[0]).toHaveValue('acc1');
    expect(selects[1]).toHaveValue('acc2');

    const swapIcon = screen.getByTestId('swap-icon');
    const swapButton = swapIcon.closest('button');
    if (swapButton) {
      await user.click(swapButton);
    }

    expect(selects[0]).toHaveValue('acc2');
    expect(selects[1]).toHaveValue('acc1');
  });

  it('calls onOpenChange when cancel button is clicked', async () => {
    const user = userEvent.setup();
    const handleOpenChange = vi.fn();
    render(<TransferModal open={true} onOpenChange={handleOpenChange} />);

    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    await user.click(cancelButton);

    expect(handleOpenChange).toHaveBeenCalledWith(false);
  });

  it('submits form successfully', async () => {
    const user = userEvent.setup();
    mockTransferFunds.mockReturnValue({ unwrap: vi.fn().mockResolvedValue({}) });

    render(<TransferModal open={true} onOpenChange={vi.fn()} />);

    const amountInput = screen.getByRole('spinbutton');
    await user.clear(amountInput);
    await user.type(amountInput, '200');

    const transferButton = screen.getByRole('button', { name: 'Transfer' });
    await user.click(transferButton);

    expect(mockTransferFunds).toHaveBeenCalledWith({
      fromAccountId: 'acc1',
      toAccountId: 'acc2',
      amount: 200,
    });
    expect(mockNotify).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Success',
      }),
    );
  });

  it('shows validation error if amount exceeds balance', async () => {
    const user = userEvent.setup();
    render(<TransferModal open={true} onOpenChange={vi.fn()} />);

    const amountInput = screen.getByRole('spinbutton');
    await user.clear(amountInput);
    await user.type(amountInput, '2000');

    expect(screen.getByText('Not enough funds')).toBeInTheDocument();

    const transferButton = screen.getByRole('button', { name: 'Transfer' });
    expect(transferButton).toBeDisabled();
  });

  it('shows validation error if from and to accounts are the same', async () => {
    const user = userEvent.setup();
    render(<TransferModal open={true} onOpenChange={vi.fn()} />);

    const amountInput = screen.getByRole('spinbutton');
    await user.clear(amountInput);
    await user.type(amountInput, '100');

    const selects = screen.getAllByRole('combobox');
    await user.selectOptions(selects[1], 'acc1');

    expect(screen.getByText('Cannot transfer to the same account')).toBeInTheDocument();
  });

  it('handles custom error correctly on transfer failure', async () => {
    const user = userEvent.setup();
    const customError = { error: 'Custom API Error' };
    mockTransferFunds.mockReturnValue({
      unwrap: vi.fn().mockRejectedValue(customError),
    });
    mockIsCustomError.mockReturnValue(true);

    render(<TransferModal open={true} onOpenChange={vi.fn()} />);

    const amountInput = screen.getByRole('spinbutton');
    await user.clear(amountInput);
    await user.type(amountInput, '100');

    const transferButton = screen.getByRole('button', { name: 'Transfer' });
    await user.click(transferButton);

    expect(mockNotifyError).toHaveBeenCalledWith('Unknown error', 'Не удалось выполнить перевод');
    expect(screen.getByText('Custom API Error')).toBeInTheDocument();
  });

  it('handles standard unknown error correctly on transfer failure', async () => {
    const user = userEvent.setup();
    mockTransferFunds.mockReturnValue({
      unwrap: vi.fn().mockRejectedValue(new Error('Network Error')),
    });
    mockIsCustomError.mockReturnValue(false);

    render(<TransferModal open={true} onOpenChange={vi.fn()} />);

    const amountInput = screen.getByRole('spinbutton');
    await user.clear(amountInput);
    await user.type(amountInput, '100');

    const transferButton = screen.getByRole('button', { name: 'Transfer' });
    await user.click(transferButton);

    expect(screen.getByText('Unknown error')).toBeInTheDocument();
  });
});
