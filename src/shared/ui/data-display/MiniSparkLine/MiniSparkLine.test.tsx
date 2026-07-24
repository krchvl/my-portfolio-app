import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import React from 'react';
import { MiniSparkLine } from './MiniSparkLine';
import type { HistoricalPricePoint } from '@/entities/asset';

vi.mock('recharts', async () => {
  const original = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...original,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => {
      if (!React.isValidElement(children)) {
        return <div data-testid="responsive-container">{children}</div>;
      }
      return (
        <div data-testid="responsive-container">
          {React.cloneElement(children, { width: 200, height: 100 } as React.Attributes)}
        </div>
      );
    },
    YAxis: (props: Record<string, unknown>) => (
      <g data-testid="y-axis" data-hide={String(props.hide)} />
    ),
  };
});

const mockPoints: HistoricalPricePoint[] = [
  { timestamp: '10:00', value: 100 },
  { timestamp: '11:00', value: 105 },
  { timestamp: '12:00', value: 98 },
];

describe('MiniSparkLine', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render correctly with default props', () => {
    const { container } = render(<MiniSparkLine points={mockPoints} isPositive={true} />);

    expect(container.querySelector('[data-testid="responsive-container"]')).toBeInTheDocument();
  });

  it('should apply positive gradient and color variables when isPositive is true', () => {
    const { container } = render(<MiniSparkLine points={mockPoints} isPositive={true} />);

    const gradient = container.querySelector('#sparklineGradient-pos');
    expect(gradient).toBeInTheDocument();

    const stopElements = container.querySelectorAll('stop');
    expect(stopElements.length).toBeGreaterThan(0);
    expect(stopElements[0]).toHaveAttribute('stop-color', 'var(--color-success)');
  });

  it('should apply negative gradient and color variables when isPositive is false', () => {
    const { container } = render(<MiniSparkLine points={mockPoints} isPositive={false} />);

    const gradient = container.querySelector('#sparklineGradient-neg');
    expect(gradient).toBeInTheDocument();

    const stopElements = container.querySelectorAll('stop');
    expect(stopElements.length).toBeGreaterThan(0);
    expect(stopElements[0]).toHaveAttribute('stop-color', 'var(--color-danger)');
  });

  it('should render YAxis when needDividers is true', () => {
    const { getByTestId, queryByTestId, rerender } = render(
      <MiniSparkLine points={mockPoints} isPositive={true} needDividers={false} />,
    );

    expect(queryByTestId('y-axis')).not.toBeInTheDocument();

    rerender(<MiniSparkLine points={mockPoints} isPositive={true} needDividers={true} />);

    expect(getByTestId('y-axis')).toBeInTheDocument();
  });

  it('should render without errors when empty points array is passed', () => {
    const { container } = render(<MiniSparkLine points={[]} isPositive={true} />);

    expect(container.querySelector('[data-testid="responsive-container"]')).toBeInTheDocument();
  });
});
