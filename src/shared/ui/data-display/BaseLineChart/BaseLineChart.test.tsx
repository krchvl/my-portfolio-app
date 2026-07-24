import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { BaseLineChart } from './BaseLineChart';
import type { HistoricalPricePoint } from '@/entities/asset';

interface MockXAxisTickProps {
  x: number;
  y: number;
  payload: { value: string };
  index: number;
}

interface MockXAxisProps {
  tick?: (props: MockXAxisTickProps) => ReactNode;
}

interface MockYAxisProps {
  tickFormatter?: (val: number) => string;
}

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  AreaChart: ({ children }: { children: ReactNode }) => (
    <div data-testid="area-chart">{children}</div>
  ),
  Area: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
  XAxis: (props: MockXAxisProps) => {
    if (props.tick) {
      return (
        <div data-testid="x-axis-ticks">
          {props.tick({ x: 0, y: 0, payload: { value: '10:00' }, index: 0 })}
          {props.tick({ x: 50, y: 0, payload: { value: '11:00' }, index: 1 })}
          {props.tick({ x: 100, y: 0, payload: { value: '12:00' }, index: 2 })}
        </div>
      );
    }
    return null;
  },
  YAxis: (props: MockYAxisProps) => {
    if (props.tickFormatter) {
      return (
        <div data-testid="y-axis-ticks">
          <span>{props.tickFormatter(500)}</span>
          <span>{props.tickFormatter(1500)}</span>
        </div>
      );
    }
    return null;
  },
}));

vi.mock('@/shared/lib/currency', () => ({
  useCurrency: () => ({
    format: (val: number) => `$${val.toLocaleString()}`,
  }),
}));

vi.mock('@/shared/lib/localization/hooks/useLang', () => ({
  useLang: () => ({
    lang: 'ru',
    t: { shared: { errorState: { title: 'Mock' } } },
  }),
}));

vi.mock('./PeriodSelector', () => ({
  default: ({ selected, onChange }: { selected: string; onChange: (p: string) => void }) => (
    <div data-testid="period-selector">
      <span>Current: {selected}</span>
      <button onClick={() => onChange('1М')}>Set 1M</button>
    </div>
  ),
}));

const mockPoints: HistoricalPricePoint[] = [
  { timestamp: '10:00', value: 100 },
  { timestamp: '11:00', value: 150 },
  { timestamp: '12:00', value: 200 },
];

describe('BaseLineChart', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render chart title, value, and positive change badge correctly', () => {
    render(
      <BaseLineChart
        title="Bitcoin Price"
        value={50000}
        changePercent={5.25}
        period={'1Д'}
        onPeriodChange={vi.fn()}
        points={mockPoints}
      />,
    );

    expect(screen.getByText('Bitcoin Price')).toBeInTheDocument();
    expect(screen.getByText('$50,000')).toBeInTheDocument();
    expect(screen.getByText('+5.25%')).toBeInTheDocument();
  });

  it('should render negative change badge when changePercent is negative', () => {
    render(
      <BaseLineChart
        title="Ethereum Price"
        value={3000}
        changePercent={-2.1}
        period={'1Д'}
        onPeriodChange={vi.fn()}
        points={mockPoints}
      />,
    );

    const badge = screen.getByText('-2.1%');
    expect(badge).toBeInTheDocument();
  });

  it('should display Skeleton when isLoading or isFetching is true', () => {
    const { rerender } = render(
      <BaseLineChart
        title="Loading Test"
        value={100}
        changePercent={0}
        period={'1Д'}
        onPeriodChange={vi.fn()}
        points={mockPoints}
        isLoading
      />,
    );

    expect(screen.queryByTestId('responsive-container')).not.toBeInTheDocument();

    rerender(
      <BaseLineChart
        title="Loading Test"
        value={100}
        changePercent={0}
        period={'1Д'}
        onPeriodChange={vi.fn()}
        points={mockPoints}
        isFetching
      />,
    );

    expect(screen.queryByTestId('responsive-container')).not.toBeInTheDocument();
  });

  it('should render ErrorState when error prop is provided', () => {
    const handleRetry = vi.fn();

    render(
      <BaseLineChart
        title="Error Test"
        value={0}
        changePercent={0}
        period={'1Д'}
        onPeriodChange={vi.fn()}
        points={[]}
        error="Failed to load chart data"
        onRetry={handleRetry}
      />,
    );

    expect(screen.getByText('Failed to load chart data')).toBeInTheDocument();
    expect(screen.queryByText('Error Test')).not.toBeInTheDocument();
  });

  it('should handle period change interaction', async () => {
    const handlePeriodChange = vi.fn();
    const user = userEvent.setup();

    render(
      <BaseLineChart
        title="Period Test"
        value={1000}
        changePercent={1}
        period={'1Д'}
        onPeriodChange={handlePeriodChange}
        points={mockPoints}
      />,
    );

    const changeButton = screen.getByRole('button', { name: /set 1m/i });
    await user.click(changeButton);

    expect(handlePeriodChange).toHaveBeenCalledTimes(1);
    expect(handlePeriodChange).toHaveBeenCalledWith('1М');
  });

  it('should render custom XAxis and YAxis tick formatters correctly', () => {
    render(
      <BaseLineChart
        title="Chart Render"
        value={100}
        changePercent={0}
        period={'1Д'}
        onPeriodChange={vi.fn()}
        points={mockPoints}
      />,
    );

    expect(screen.getByTestId('x-axis-ticks')).toBeInTheDocument();
    expect(screen.getByTestId('y-axis-ticks')).toBeInTheDocument();
    expect(screen.getByText('500')).toBeInTheDocument();
    expect(screen.getByText('2К')).toBeInTheDocument();
  });

  it('should gracefully handle empty points or points with zero first value', () => {
    render(
      <BaseLineChart
        title="Zero Test"
        value={0}
        changePercent={0}
        period={'1Д'}
        onPeriodChange={vi.fn()}
        points={[{ timestamp: '10:00', value: 0 }]}
      />,
    );

    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
  });

  it('should render mobile state layout when innerWidth is small', () => {
    const originalInnerWidth = window.innerWidth;
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 500 });

    render(
      <BaseLineChart
        title="Mobile View"
        value={100}
        changePercent={0}
        period={'1Д'}
        onPeriodChange={vi.fn()}
        points={mockPoints}
      />,
    );

    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();

    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: originalInnerWidth,
    });
  });
});
