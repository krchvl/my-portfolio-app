import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { EventListItem } from './EventListItem';
import { useGetAssetDetailsQuery } from '@/entities/asset';
import { type CalendarEvent } from '../model/types';

vi.mock('@/entities/asset', () => ({
  useGetAssetDetailsQuery: vi.fn(),
}));

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({ t: (key: string) => key }),
}));

vi.mock('@/shared/lib/currency', () => ({
  useCurrency: () => ({
    format: (val: number) => `$${val}`,
  }),
}));

vi.mock('@/shared/lib/timezone', () => ({
  useTimeZone: () => ({
    formatEventTime: () => '12:00',
  }),
}));

vi.mock('../lib/getTitleOfEvent', () => ({
  getTitleOfEvent: vi.fn(() => 'Gazprom Coupon'),
}));

describe('EventListItem', () => {
  const mockEvent: CalendarEvent = {
    id: 'evt-2',
    assetId: 'ast-200',
    type: 'coupon',
    datetime: '2026-08-01T12:00:00Z',
    amount: 150,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders Skeleton during loading state', () => {
    vi.mocked(useGetAssetDetailsQuery).mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    } as unknown as ReturnType<typeof useGetAssetDetailsQuery>);

    const { container } = render(<EventListItem event={mockEvent} />);

    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders null on error state', () => {
    vi.mocked(useGetAssetDetailsQuery).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: { status: 404 },
    } as unknown as ReturnType<typeof useGetAssetDetailsQuery>);

    const { container } = render(<EventListItem event={mockEvent} />);

    expect(container.firstChild).toBeNull();
  });

  it('renders formatted event data with positive amount color', () => {
    vi.mocked(useGetAssetDetailsQuery).mockReturnValue({
      data: { id: 'ast-200', name: 'Gazprom' },
      isLoading: false,
      error: null,
    } as unknown as ReturnType<typeof useGetAssetDetailsQuery>);

    render(<EventListItem event={mockEvent} />);

    expect(screen.getByText('12:00')).toBeInTheDocument();
    expect(screen.getByText('Gazprom Coupon')).toBeInTheDocument();

    const amountElement = screen.getByText('$150');
    expect(amountElement).toBeInTheDocument();
    expect(amountElement).toHaveClass('text-success');
  });

  it('renders negative amount with danger color', () => {
    vi.mocked(useGetAssetDetailsQuery).mockReturnValue({
      data: { id: 'ast-200', name: 'Gazprom' },
      isLoading: false,
      error: null,
    } as unknown as ReturnType<typeof useGetAssetDetailsQuery>);

    const negativeEvent: CalendarEvent = { ...mockEvent, amount: -50 };
    render(<EventListItem event={negativeEvent} />);

    const amountElement = screen.getByText('$-50');
    expect(amountElement).toHaveClass('text-danger');
  });

  it('does not render amount section if amount is not provided', () => {
    vi.mocked(useGetAssetDetailsQuery).mockReturnValue({
      data: { id: 'ast-200', name: 'Gazprom' },
      isLoading: false,
      error: null,
    } as unknown as ReturnType<typeof useGetAssetDetailsQuery>);

    const eventWithoutAmount: CalendarEvent = { ...mockEvent, amount: undefined };
    render(<EventListItem event={eventWithoutAmount} />);

    expect(screen.queryByText('$150')).not.toBeInTheDocument();
  });
});
