import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { EventCellBadge } from './EventCellBadge';
import { useGetAssetDetailsQuery } from '@/entities/asset';
import { type CalendarEvent } from '../model/types';

vi.mock('@/entities/asset', () => ({
  useGetAssetDetailsQuery: vi.fn(),
}));

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({ t: (key: string) => key }),
}));

vi.mock('../lib/getTitleOfEvent', () => ({
  getTitleOfEvent: vi.fn(() => 'Sberbank Dividend'),
}));

vi.mock('../lib/getEventStyles', () => ({
  getEventStyles: vi.fn(() => ({ bgClass: 'bg-emerald-500' })),
}));

describe('EventCellBadge', () => {
  const mockEvent: CalendarEvent = {
    id: 'evt-1',
    assetId: 'ast-100',
    type: 'dividend',
    datetime: '2026-08-01T10:00:00Z',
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

    const { container } = render(<EventCellBadge event={mockEvent} />);

    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders null on error state', () => {
    vi.mocked(useGetAssetDetailsQuery).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: { status: 500 },
    } as unknown as ReturnType<typeof useGetAssetDetailsQuery>);

    const { container } = render(<EventCellBadge event={mockEvent} />);

    expect(container.firstChild).toBeNull();
  });

  it('renders event title on success', () => {
    vi.mocked(useGetAssetDetailsQuery).mockReturnValue({
      data: { id: 'ast-100', name: 'Sberbank' },
      isLoading: false,
      error: null,
    } as unknown as ReturnType<typeof useGetAssetDetailsQuery>);

    render(<EventCellBadge event={mockEvent} />);

    expect(screen.getByText('Sberbank Dividend')).toBeInTheDocument();
  });

  it('calls onClick with assetId and stops propagation', () => {
    vi.mocked(useGetAssetDetailsQuery).mockReturnValue({
      data: { id: 'ast-100', name: 'Sberbank' },
      isLoading: false,
      error: null,
    } as unknown as ReturnType<typeof useGetAssetDetailsQuery>);

    const onClickMock = vi.fn();
    const parentOnClickMock = vi.fn();

    render(
      <div onClick={parentOnClickMock}>
        <EventCellBadge event={mockEvent} onClick={onClickMock} />
      </div>,
    );

    const cardElement = screen.getByText('Sberbank Dividend');
    fireEvent.click(cardElement);

    expect(onClickMock).toHaveBeenCalledWith('ast-100');
    expect(parentOnClickMock).not.toHaveBeenCalled();
  });
});
