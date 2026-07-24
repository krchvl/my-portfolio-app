import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render correctly with default classes', () => {
    const { container } = render(<Skeleton data-testid="skeleton-root" />);

    const root = screen.getByTestId('skeleton-root');
    expect(root).toBeInTheDocument();
    expect(container.firstChild).toHaveClass(
      'bg-skeleton-highlight',
      'h-4',
      'w-full',
      'animate-pulse',
      'rounded-md',
    );
  });

  it('should merge custom className with default classes', () => {
    const { container } = render(<Skeleton className="h-10 w-10 rounded-full" />);

    const root = container.firstChild as HTMLElement;
    expect(root).toHaveClass('h-10', 'w-10', 'rounded-full');
    expect(root).toHaveClass('animate-pulse', 'bg-skeleton-highlight');
  });

  it('should pass down additional HTML attributes', () => {
    render(<Skeleton data-testid="skeleton-element" aria-hidden="true" />);

    const root = screen.getByTestId('skeleton-element');
    expect(root).toHaveAttribute('aria-hidden', 'true');
  });
});
