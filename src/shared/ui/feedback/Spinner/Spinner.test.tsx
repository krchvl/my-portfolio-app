import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { createRef } from 'react';
import { Spinner } from './Spinner';

describe('Spinner', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render correctly with default props and accessibility attributes', () => {
    render(<Spinner />);

    const spinner = screen.getByRole('status', { name: 'Загрузка' });
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveClass('size-5', 'animate-spin', 'rounded-full');
  });

  it('should apply small size classes when size="sm"', () => {
    render(<Spinner size="sm" />);

    const spinner = screen.getByRole('status');
    expect(spinner).toHaveClass('size-4');
  });

  it('should apply large size classes when size="lg"', () => {
    render(<Spinner size="lg" />);

    const spinner = screen.getByRole('status');
    expect(spinner).toHaveClass('size-7', 'border-3');
  });

  it('should forward ref to root HTML element', () => {
    const ref = createRef<HTMLDivElement>();

    render(<Spinner ref={ref} />);

    expect(ref.current).not.toBeNull();
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should merge custom className with variant classes', () => {
    render(<Spinner className="text-primary my-2" />);

    const spinner = screen.getByRole('status');
    expect(spinner).toHaveClass('text-primary', 'my-2');
    expect(spinner).toHaveClass('animate-spin');
  });

  it('should allow overriding aria-label', () => {
    render(<Spinner aria-label="Custom loading message" />);

    expect(screen.getByRole('status', { name: 'Custom loading message' })).toBeInTheDocument();
  });

  it('should pass down additional HTML attributes', () => {
    render(<Spinner data-testid="spinner-root" aria-live="polite" />);

    const spinner = screen.getByTestId('spinner-root');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveAttribute('aria-live', 'polite');
  });
});
