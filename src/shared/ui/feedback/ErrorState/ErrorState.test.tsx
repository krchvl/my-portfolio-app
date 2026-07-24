import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import React, { createRef } from 'react';
import { ErrorState } from './ErrorState';

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      shared: {
        errorState: {
          title: 'Default Error Title',
          description: 'Default error description',
          retryText: 'Try Again',
        },
      },
    },
  }),
}));

vi.mock('lucide-react', () => ({
  TriangleAlert: () => <svg data-testid="default-triangle-icon" />,
}));

vi.mock('@/shared/ui/controls', () => ({
  Button: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
    <button onClick={onClick}>{children}</button>
  ),
}));

describe('ErrorState', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render fallback title from localization when title is not provided', () => {
    render(<ErrorState />);

    expect(
      screen.getByRole('heading', { level: 3, name: 'Default Error Title' }),
    ).toBeInTheDocument();
  });

  it('should render custom title when title prop is provided', () => {
    render(<ErrorState title="Custom Connection Error" />);

    expect(
      screen.getByRole('heading', { level: 3, name: 'Custom Connection Error' }),
    ).toBeInTheDocument();
  });

  it('should render default icon when no icon prop is passed', () => {
    render(<ErrorState />);

    expect(screen.getByTestId('default-triangle-icon')).toBeInTheDocument();
  });

  it('should render custom icon when icon prop is provided', () => {
    render(<ErrorState icon={<span data-testid="custom-icon">Alert</span>} />);

    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
  });

  it('should render description when provided', () => {
    render(<ErrorState description="Failed to load user profile." />);

    expect(screen.getByText('Failed to load user profile.')).toBeInTheDocument();
  });

  it('should not render description paragraph when description prop is undefined or empty', () => {
    const { container: undefinedContainer } = render(<ErrorState />);
    expect(undefinedContainer.querySelector('p')).not.toBeInTheDocument();

    cleanup();

    const { container: emptyContainer } = render(<ErrorState description="" />);
    expect(emptyContainer.querySelector('p')).not.toBeInTheDocument();
  });

  it('should render retry button and trigger onRetry callback on click', () => {
    const handleRetry = vi.fn();
    render(<ErrorState onRetry={handleRetry} />);

    const retryButton = screen.getByRole('button', { name: 'Try Again' });
    expect(retryButton).toBeInTheDocument();

    fireEvent.click(retryButton);
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  it('should render custom retryText on retry button', () => {
    const handleRetry = vi.fn();
    render(<ErrorState retryText="Reload Page" onRetry={handleRetry} />);

    expect(screen.getByRole('button', { name: 'Reload Page' })).toBeInTheDocument();
  });

  it('should not render retry button when onRetry is undefined', () => {
    render(<ErrorState />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('should forward ref to root HTML element', () => {
    const ref = createRef<HTMLDivElement>();

    render(<ErrorState ref={ref} />);

    expect(ref.current).not.toBeNull();
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should merge custom className with default classes', () => {
    const { container } = render(<ErrorState className="custom-error-class" />);

    const rootElement = container.firstChild as HTMLElement;
    expect(rootElement).toHaveClass('custom-error-class');
    expect(rootElement).toHaveClass('flex', 'h-full', 'w-full');
  });

  it('should pass down additional HTML attributes', () => {
    render(<ErrorState data-testid="error-state-root" aria-live="assertive" />);

    const root = screen.getByTestId('error-state-root');
    expect(root).toBeInTheDocument();
    expect(root).toHaveAttribute('aria-live', 'assertive');
  });
});
