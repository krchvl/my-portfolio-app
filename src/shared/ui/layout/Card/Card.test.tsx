import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { createRef } from 'react';
import { Card } from './Card';

describe('Card', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render children correctly with default variants', () => {
    render(<Card>Card Content</Card>);

    const card = screen.getByText('Card Content');
    expect(card).toBeInTheDocument();
    expect(card).toHaveClass(
      'rounded-ui',
      'border',
      'border-border',
      'bg-surface',
      'shadow-none',
      'p-6',
    );
  });

  it('should apply variant styles correctly', () => {
    const { rerender } = render(<Card variant="raised">Raised Card</Card>);
    let card = screen.getByText('Raised Card');
    expect(card).toHaveClass('shadow-sm');

    rerender(<Card variant="secondary">Secondary Card</Card>);
    card = screen.getByText('Secondary Card');
    expect(card).toHaveClass('bg-surface-secondary/40', 'border-transparent');
  });

  it('should apply size variants correctly', () => {
    const { rerender } = render(<Card size="none">No Padding</Card>);
    let card = screen.getByText('No Padding');
    expect(card).toHaveClass('p-0');

    rerender(<Card size="sm">Small Padding</Card>);
    card = screen.getByText('Small Padding');
    expect(card).toHaveClass('p-4');

    rerender(<Card size="md">Medium Padding</Card>);
    card = screen.getByText('Medium Padding');
    expect(card).toHaveClass('p-6');
  });

  it('should apply hoverable classes when hoverable is true', () => {
    render(<Card hoverable>Hoverable Card</Card>);

    const card = screen.getByText('Hoverable Card');
    expect(card).toHaveClass('hover:border-border-hover', 'hover:shadow-md', 'cursor-pointer');
  });

  it('should forward ref to root HTML element', () => {
    const ref = createRef<HTMLDivElement>();

    render(<Card ref={ref}>Ref Test</Card>);

    expect(ref.current).not.toBeNull();
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('should merge custom className with variant classes', () => {
    const { container } = render(<Card className="custom-card-class flex-1" />);

    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass('custom-card-class', 'flex-1');
    expect(card).toHaveClass('rounded-ui', 'bg-surface');
  });

  it('should pass down additional HTML attributes', () => {
    render(
      <Card data-testid="card-root" aria-label="Dashboard card">
        Card
      </Card>,
    );

    const card = screen.getByTestId('card-root');
    expect(card).toBeInTheDocument();
    expect(card).toHaveAttribute('aria-label', 'Dashboard card');
  });
});
