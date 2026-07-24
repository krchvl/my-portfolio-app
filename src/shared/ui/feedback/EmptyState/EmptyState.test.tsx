import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { createRef } from 'react';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render required props correctly', () => {
    render(<EmptyState icon={<span data-testid="mock-icon">Icon</span>} title="No items found" />);

    expect(screen.getByTestId('mock-icon')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'No items found' })).toBeInTheDocument();
    expect(screen.queryByRole('paragraph')).not.toBeInTheDocument();
  });

  it('should render description when provided', () => {
    render(
      <EmptyState
        icon={<div>Icon</div>}
        title="No Data"
        description="Try adjusting your filters or search term."
      />,
    );

    expect(screen.getByText('Try adjusting your filters or search term.')).toBeInTheDocument();
  });

  it('should render action slot when provided', () => {
    render(
      <EmptyState
        icon={<div>Icon</div>}
        title="No Data"
        action={<button data-testid="action-btn">Create Item</button>}
      />,
    );

    expect(screen.getByTestId('action-btn')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create Item' })).toBeInTheDocument();
  });

  it('should forward ref to root HTML element', () => {
    const ref = createRef<HTMLDivElement>();

    render(<EmptyState ref={ref} icon={<div>Icon</div>} title="Ref Test" />);

    expect(ref.current).not.toBeNull();
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should merge custom className with default classes', () => {
    const { container } = render(
      <EmptyState icon={<div>Icon</div>} title="Class Test" className="custom-test-class" />,
    );

    const rootElement = container.firstChild as HTMLElement;
    expect(rootElement).toHaveClass('custom-test-class');
    expect(rootElement).toHaveClass('flex', 'h-full', 'w-full');
  });

  it('should pass down additional HTML attributes', () => {
    render(
      <EmptyState
        icon={<div>Icon</div>}
        title="Props Test"
        data-testid="empty-state-root"
        aria-label="Empty notification container"
      />,
    );

    const root = screen.getByTestId('empty-state-root');
    expect(root).toBeInTheDocument();
    expect(root).toHaveAttribute('aria-label', 'Empty notification container');
  });
});
