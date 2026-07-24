import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { ChartTooltip } from './ChartTooltip';

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      dashboard: {
        tooltip: {
          cost: 'Cost',
          change: 'Change',
        },
      },
    },
  }),
}));

vi.mock('@/shared/lib/period', () => ({
  getPeriodLabel: (period: string) => period,
}));

vi.mock('@/shared/lib/currency', () => ({
  useCurrency: () => ({
    format: (val: number) => (val < 0 ? `-$${Math.abs(val)}` : `$${val}`),
  }),
}));

vi.mock('@/shared/lib/format', () => ({
  formatPercent: (val: number) => `${val}%`,
}));

const mockPayload = [
  {
    value: 1250,
    payload: {
      timestamp: '2026-07-23 14:00',
      changeAbsolute: 50,
      changePercent: 4.17,
      periodLabel: '1Д' as const,
    },
  },
];

describe('ChartTooltip', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should return null when active is false', () => {
    const { container } = render(
      <ChartTooltip active={false} payload={mockPayload} variant="area" />,
    );

    expect(container.firstChild).toBeNull();
  });

  it('should return null when payload is missing or empty', () => {
    const { container: emptyContainer } = render(
      <ChartTooltip active={true} payload={[]} variant="area" />,
    );
    expect(emptyContainer.firstChild).toBeNull();

    const { container: undefinedContainer } = render(
      <ChartTooltip active={true} payload={undefined} variant="area" />,
    );
    expect(undefinedContainer.firstChild).toBeNull();
  });

  it('should render default variant correctly with positive values', () => {
    render(<ChartTooltip active={true} payload={mockPayload} variant="area" />);

    expect(screen.getByText('2026-07-23 14:00')).toBeInTheDocument();
    expect(screen.getByText('1Д')).toBeInTheDocument();
    expect(screen.getByText('Cost')).toBeInTheDocument();
    expect(screen.getByText('$1250')).toBeInTheDocument();
    expect(screen.getByText('+$50')).toBeInTheDocument();
    expect(screen.getByText('Change')).toBeInTheDocument();
    expect(screen.getByText('4.17%')).toBeInTheDocument();
  });

  it('should render default variant correctly with negative values', () => {
    const negativePayload = [
      {
        value: 950,
        payload: {
          timestamp: '2026-07-23 15:00',
          changeAbsolute: -50,
          changePercent: -5.0,
          periodLabel: '1М' as const,
        },
      },
    ];

    render(<ChartTooltip active={true} payload={negativePayload} variant="area" />);

    expect(screen.getByText('$950')).toBeInTheDocument();
    expect(screen.getByText('-$50')).toBeInTheDocument();
    expect(screen.getByText('-5%')).toBeInTheDocument();
  });

  it('should render compact variant correctly with positive values', () => {
    render(<ChartTooltip active={true} payload={mockPayload} variant="compact" />);

    expect(screen.getByText('2026-07-23 14:00')).toBeInTheDocument();
    expect(screen.getByText('1Д')).toBeInTheDocument();
    expect(screen.getByText('$1250')).toBeInTheDocument();
    expect(screen.getByText('(4.17%)')).toBeInTheDocument();
  });

  it('should render compact variant correctly with negative values', () => {
    const negativeCompactPayload = [
      {
        value: 800,
        payload: {
          timestamp: '2026-07-23 17:00',
          changePercent: -2.5,
          periodLabel: '1Д' as const,
        },
      },
    ];

    render(<ChartTooltip active={true} payload={negativeCompactPayload} variant="compact" />);

    const percentSpan = screen.getByText('(-2.5%)');
    expect(percentSpan).toBeInTheDocument();
    expect(percentSpan).toHaveClass('text-danger');
  });

  it('should omit optional change sections in compact variant when changePercent is undefined', () => {
    const minimalPayload = [
      {
        value: 300,
        payload: {
          timestamp: '2026-07-23 18:00',
        },
      },
    ];

    render(<ChartTooltip active={true} payload={minimalPayload} variant="compact" />);

    expect(screen.getByText('$300')).toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });

  it('should fallback to default periodLabel "1Д" when periodLabel is undefined', () => {
    const payloadWithoutPeriod = [
      {
        value: 1000,
        payload: {
          timestamp: '2026-07-23 19:00',
        },
      },
    ];

    render(<ChartTooltip active={true} payload={payloadWithoutPeriod} variant="area" />);

    expect(screen.getByText('1Д')).toBeInTheDocument();
  });

  it('should omit optional change sections when changeAbsolute or changePercent are undefined', () => {
    const minimalPayload = [
      {
        value: 500,
        payload: {
          timestamp: '2026-07-23 16:00',
        },
      },
    ];

    render(<ChartTooltip active={true} payload={minimalPayload} variant="area" />);

    expect(screen.getByText('$500')).toBeInTheDocument();
    expect(screen.queryByText('Change')).not.toBeInTheDocument();
  });
});
