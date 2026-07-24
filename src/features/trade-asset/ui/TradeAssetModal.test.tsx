import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TradeAssetModal } from './TradeAssetModal';
import type { AssetDetails } from '@/entities/asset';

const mockTradeAsset = vi.fn();
const mockNotify = vi.fn();
const mockNotifyError = vi.fn();
const mockIsCustomError = vi.fn();
let mockIsAccountLoading = false;

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      assetDetails: {
        tradeModal: {
          titleBuy: 'Buy Asset',
          titleSell: 'Sell Asset',
          operationType: 'Operation',
          quantity: 'Quantity',
          inPortfolioCount: 'In portfolio',
          commission: 'Commission',
          orderCost: 'Order cost',
          total: 'Total',
          availableFunds: 'Available',
          availableInPortfolio: 'Available',
          validation: {
            minQuantity: 'Min 1',
            insufficientFunds: 'Not enough funds',
            insufficientAssets: 'Not enough assets',
          },
          notifications: {
            successBuyTitle: 'Bought {name}',
            successSellTitle: 'Sold {name}',
            successDescription: 'Success',
            errorTitle: 'Error',
            errorDescription: 'Error',
          },
        },
        actions: {
          buy: 'Buy',
          sell: 'Sell',
          buyAction: 'Buy',
          sellAction: 'Sell',
        },
      },
      shared: {
        units: 'pcs',
        all: 'All',
        unknownError: 'Unknown error',
        form: { cancel: 'Cancel' },
      },
    },
  }),
}));

vi.mock('@/shared/lib/currency', () => ({
  useCurrency: () => ({
    format: (val: number) => `$${val}`,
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
    data: [{ balance: 10000 }],
    isLoading: mockIsAccountLoading,
    isSuccess: true,
  }),
}));

vi.mock('@/entities/asset', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/entities/asset')>();
  return {
    ...actual,
    useTradeAssetMutation: () => [mockTradeAsset, { isLoading: false }],
    TRADING_COMMISSION_RATE: 0.01,
  };
});

const mockAsset: AssetDetails = {
  id: 'AAPL',
  name: 'Apple Inc.',
  ticker: 'AAPL',
  category: 'bonds',
  currentPrice: 150,
  changePercent: 2.5,
  changeAbsolute: 3.75,
  isFavorite: true,
  metrics: {
    marketCap: '',
    pe: 12,
    dividendYield: 30,
    eps: 10,
  },
  description: 'Apple Inc. technology company',
  iconUrl: '/icons/aapl.svg',
  invertOnDark: false,
  myPosition: {
    amount: 10,
    avgPrice: 140,
    totalValue: 200,
    totalChangeAbsolute: 12,
    totalChangePercent: 30,
  },
};

describe('TradeAssetModal', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    mockIsAccountLoading = false;
  });

  it('returns null if asset is not provided', () => {
    const { container } = render(
      // @ts-expect-error testing null asset
      <TradeAssetModal open={true} onOpenChange={vi.fn()} asset={null} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders asset details correctly', () => {
    render(<TradeAssetModal open={true} onOpenChange={vi.fn()} asset={mockAsset} />);

    const titleElements = screen.getAllByText('Apple Inc.');
    expect(titleElements[0]).toBeInTheDocument();
  });

  it('allows entering quantity', async () => {
    const user = userEvent.setup();
    render(<TradeAssetModal open={true} onOpenChange={vi.fn()} asset={mockAsset} />);

    const inputs = screen.getAllByRole('spinbutton');
    const quantityInput = inputs[0];

    await user.clear(quantityInput);
    await user.type(quantityInput, '5');

    expect(quantityInput).toHaveValue(5);
  });

  it('switches between buy and sell tabs', async () => {
    const user = userEvent.setup();
    render(<TradeAssetModal open={true} onOpenChange={vi.fn()} asset={mockAsset} />);

    const sellTab = screen.getByRole('tab', { name: 'Sell' });
    await user.click(sellTab);

    expect(screen.getByRole('button', { name: 'Sell' })).toBeInTheDocument();
  });

  it('calculates buy quantity correctly when percentage preset is clicked', async () => {
    const user = userEvent.setup();
    render(
      <TradeAssetModal open={true} onOpenChange={vi.fn()} asset={mockAsset} initialType="buy" />,
    );

    const fiftyPercentButton = screen.getByRole('button', { name: '50%' });
    await user.click(fiftyPercentButton);

    const inputs = screen.getAllByRole('spinbutton');
    expect(inputs[0]).toHaveValue(33);
  });

  it('handles All preset button click for sell', async () => {
    const user = userEvent.setup();
    render(
      <TradeAssetModal open={true} onOpenChange={vi.fn()} asset={mockAsset} initialType="sell" />,
    );

    const allButtons = screen.getAllByRole('button', { name: /all/i });
    await user.click(allButtons[0]);

    const inputs = screen.getAllByRole('spinbutton');
    expect(inputs[0]).toHaveValue(mockAsset.myPosition?.amount);
  });

  it('shows validation error if selling more assets than owned', async () => {
    const user = userEvent.setup();
    render(
      <TradeAssetModal open={true} onOpenChange={vi.fn()} asset={mockAsset} initialType="sell" />,
    );

    const inputs = screen.getAllByRole('spinbutton');
    const quantityInput = inputs[0];

    await user.clear(quantityInput);
    await user.type(quantityInput, '15');

    expect(screen.getByText('Not enough assets')).toBeInTheDocument();
  });

  it('shows loading spinner for balance when account data is loading in buy mode', () => {
    mockIsAccountLoading = true;
    render(
      <TradeAssetModal open={true} onOpenChange={vi.fn()} asset={mockAsset} initialType="buy" />,
    );

    const spinners = screen.getAllByRole('status');
    expect(spinners.length).toBeGreaterThan(0);
  });

  it('submits buy form successfully and calls notify', async () => {
    const user = userEvent.setup();
    mockTradeAsset.mockReturnValue({ unwrap: vi.fn().mockResolvedValue({}) });

    render(
      <TradeAssetModal open={true} onOpenChange={vi.fn()} asset={mockAsset} initialType="buy" />,
    );

    const buyButton = screen.getByRole('button', { name: 'Buy' });
    await user.click(buyButton);

    expect(mockTradeAsset).toHaveBeenCalledWith({
      assetId: 'AAPL',
      quantity: 1,
      type: 'buy',
    });
    expect(mockNotify).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Bought Apple Inc.',
      }),
    );
  });

  it('handles custom error correctly on trade failure', async () => {
    const user = userEvent.setup();
    const customError = { error: 'Trading Custom Error' };
    mockTradeAsset.mockReturnValue({
      unwrap: vi.fn().mockRejectedValue(customError),
    });
    mockIsCustomError.mockReturnValue(true);

    render(
      <TradeAssetModal open={true} onOpenChange={vi.fn()} asset={mockAsset} initialType="buy" />,
    );

    const buyButton = screen.getByRole('button', { name: 'Buy' });
    await user.click(buyButton);

    expect(mockNotifyError).toHaveBeenCalled();
    expect(screen.getByText('Trading Custom Error')).toBeInTheDocument();
  });

  it('handles standard unknown error correctly on trade failure', async () => {
    const user = userEvent.setup();
    mockTradeAsset.mockReturnValue({
      unwrap: vi.fn().mockRejectedValue(new Error('Network Fail')),
    });
    mockIsCustomError.mockReturnValue(false);

    render(
      <TradeAssetModal open={true} onOpenChange={vi.fn()} asset={mockAsset} initialType="buy" />,
    );

    const buyButton = screen.getByRole('button', { name: 'Buy' });
    await user.click(buyButton);

    expect(screen.getByText('Unknown error')).toBeInTheDocument();
  });

  it('calls onOpenChange when close button is clicked', async () => {
    const user = userEvent.setup();
    const handleOpenChange = vi.fn();

    render(<TradeAssetModal open={true} onOpenChange={handleOpenChange} asset={mockAsset} />);

    const closeButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(closeButton);

    expect(handleOpenChange).toHaveBeenCalledWith(false);
  });
});
