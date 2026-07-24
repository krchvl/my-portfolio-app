import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { OperationTable, type OperationTableProps } from './OperationTable';
import { useGetAccountsQuery } from '@/entities/account';
import type { Operation } from '@/entities/operation/model/types';

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      shared: {
        unknownError: 'Unknown error',
        units: 'pcs',
      },
      operations: {
        table: {
          id: 'ID',
          account: 'Account',
          time: 'Time',
          name: 'Name',
          quantity: 'Quantity',
          price: 'Price',
          total: 'Total',
          types: {
            deposit: 'Deposit',
            withdraw: 'Withdraw',
            transfer: 'Transfer',
          },
        },
        filters: {
          type: {
            buy: 'Buy',
            sell: 'Sell',
            deposit: 'Deposit',
            withdraw: 'Withdraw',
            dividends: 'Dividends',
            transfer: 'Transfer',
          },
        },
      },
      dashboard: {
        investmentAccount: 'Investment Account',
        regularAccount: 'Regular Account',
      },
    },
  }),
}));

vi.mock('@/shared/lib/timezone', () => ({
  useTimeZone: () => ({
    formatDateRelative: (date: string) => `Formatted(${date})`,
  }),
}));

vi.mock('@/shared/lib/currency', () => ({
  useCurrency: () => ({
    format: (amount: number) => `$${amount.toFixed(2)}`,
  }),
}));

vi.mock('@/entities/account', () => ({
  useGetAccountsQuery: vi.fn(),
}));

vi.mock('@/entities/asset', () => ({
  AssetAvatar: ({ name }: { name: string }) => <div data-testid="asset-avatar">{name}</div>,
}));

vi.mock('@/shared/ui/feedback', () => ({
  Skeleton: ({ className }: { className?: string }) => (
    <div data-testid="skeleton" className={className} />
  ),
  ErrorState: ({ description, onRetry }: { description: string; onRetry?: () => void }) => (
    <div data-testid="error-state">
      <span>{description}</span>
      {onRetry && <button onClick={onRetry}>Retry</button>}
    </div>
  ),
}));

const mockAccounts = [
  { id: 'acc-1', type: 'investment', name: 'Brokerage' },
  { id: 'acc-2', type: 'regular', name: 'Checking' },
];

const mockOperations: Operation[] = [
  {
    id: 'op-1',
    accountId: 'acc-1',
    type: 'buy',
    title: 'Apple Inc.',
    quantity: 10,
    price: 150,
    totalAmount: 1500,
    date: '2026-07-20T10:00:00Z',
  },
  {
    id: 'op-2',
    accountId: 'acc-2',
    type: 'topUp',
    title: 'Deposit',
    totalAmount: 500,
    date: '2026-07-21T10:00:00Z',
  },
  {
    id: 'op-3',
    accountId: 'acc-1',
    type: 'sell',
    title: 'Tesla Inc.',
    quantity: 5,
    price: 200,
    totalAmount: 1000,
    date: '2026-07-22T10:00:00Z',
  },
  {
    id: 'op-4',
    accountId: 'acc-3', // Несуществующий аккаунт для проверки fallback «—»
    type: 'withdrawal',
    title: 'Withdraw',
    totalAmount: 200,
    date: '2026-07-23T10:00:00Z',
  },
  {
    id: 'op-5',
    accountId: 'acc-1',
    type: 'dividend',
    title: 'Dividends',
    totalAmount: 50,
    date: '2026-07-24T10:00:00Z',
  },
  {
    id: 'op-6',
    accountId: 'acc-2',
    type: 'transfer',
    title: 'Transfer',
    totalAmount: 300,
    date: '2026-07-25T10:00:00Z',
  },
];

describe('OperationTable', () => {
  const defaultProps: OperationTableProps = {
    variant: 'classic',
    operations: mockOperations,
    isLoading: false,
    error: null,
    onRetry: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useGetAccountsQuery).mockReturnValue({
      data: mockAccounts,
      isLoading: false,
      error: null,
    } as unknown as ReturnType<typeof useGetAccountsQuery>);
  });

  afterEach(() => {
    cleanup();
  });

  it('renders skeleton rows when isLoading is true', () => {
    render(<OperationTable {...defaultProps} isLoading={true} />);

    const skeletons = screen.getAllByTestId('skeleton');
    expect(skeletons.length).toBeGreaterThan(0);
    expect(screen.queryByText('Apple Inc.')).not.toBeInTheDocument();
  });

  it('renders skeleton rows when accountsIsLoading is true', () => {
    vi.mocked(useGetAccountsQuery).mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    } as unknown as ReturnType<typeof useGetAccountsQuery>);

    render(<OperationTable {...defaultProps} />);

    const skeletons = screen.getAllByTestId('skeleton');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders error state when error prop is present', () => {
    const onRetryMock = vi.fn();
    render(
      <OperationTable {...defaultProps} error="Failed to fetch operations" onRetry={onRetryMock} />,
    );

    expect(screen.getByTestId('error-state')).toBeInTheDocument();
    expect(screen.getByText('Failed to fetch operations')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Retry'));
    expect(onRetryMock).toHaveBeenCalledTimes(1);
  });

  it('renders error state when accounts error is present', () => {
    vi.mocked(useGetAccountsQuery).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: 'Failed to fetch accounts',
    } as unknown as ReturnType<typeof useGetAccountsQuery>);

    render(<OperationTable {...defaultProps} />);

    expect(screen.getByTestId('error-state')).toBeInTheDocument();
  });

  it('renders classic table headers and operation data correctly', () => {
    render(<OperationTable {...defaultProps} variant="classic" />);

    expect(screen.getByText('Time')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Quantity')).toBeInTheDocument();
    expect(screen.getByText('Price')).toBeInTheDocument();
    expect(screen.getByText('Total')).toBeInTheDocument();

    expect(screen.queryByText('ID')).not.toBeInTheDocument();
    expect(screen.queryByText('Account')).not.toBeInTheDocument();

    expect(screen.getByText('Apple Inc.')).toBeInTheDocument();
    expect(screen.getAllByText('Deposit')[0]).toBeInTheDocument();
    expect(screen.getByText('10 pcs')).toBeInTheDocument();
    expect(screen.getByText('$150.00')).toBeInTheDocument();
  });

  it('renders extended table headers and account info when variant is extended', () => {
    render(<OperationTable {...defaultProps} variant="extended" />);

    expect(screen.getByText('ID')).toBeInTheDocument();
    expect(screen.getByText('Account')).toBeInTheDocument();

    expect(screen.getByText('op-1')).toBeInTheDocument();
    expect(screen.getByText('op-2')).toBeInTheDocument();
    expect(screen.getAllByText('—').length).toBeGreaterThan(0); // Проверка наличия дефисов-fallback

    expect(screen.getAllByText('Investment Account').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Regular Account').length).toBeGreaterThan(0);
  });

  it('correctly styles positive and negative total amounts', () => {
    render(<OperationTable {...defaultProps} />);

    const buyTotal = screen.getByText(/-\s*\$1500\.00/);
    expect(buyTotal).toHaveClass('text-danger');

    const depositTotal = screen.getByText(/\s*\$500\.00/);
    expect(depositTotal).toHaveClass('text-success');

    const sellTotal = screen.getByText(/\s*\$1000\.00/);
    expect(sellTotal).toHaveClass('text-success');
  });

  it('renders empty table when operations array is empty', () => {
    render(<OperationTable {...defaultProps} operations={[]} />);

    expect(screen.getByText('Time')).toBeInTheDocument();
    expect(screen.queryByText('Apple Inc.')).not.toBeInTheDocument();
  });
});
