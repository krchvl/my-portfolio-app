import { createRef } from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { Badge } from './Badge';

describe('Badge', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render content correctly', () => {
    render(<Badge>Active</Badge>);

    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('should apply default variant and size classes', () => {
    render(<Badge>Default</Badge>);

    const badge = screen.getByText('Default');
    expect(badge).toHaveClass('bg-surface-secondary');
    expect(badge).toHaveClass('text-foreground-secondary');
    expect(badge).toHaveClass('px-1');
  });

  it('should apply custom variant classes', () => {
    const { rerender } = render(<Badge variant="success">Success</Badge>);
    expect(screen.getByText('Success')).toHaveClass('bg-status-success-muted');

    rerender(<Badge variant="danger">Danger</Badge>);
    expect(screen.getByText('Danger')).toHaveClass('bg-status-danger-muted');

    rerender(<Badge variant="warning">Warning</Badge>);
    expect(screen.getByText('Warning')).toHaveClass('bg-warning/10');

    rerender(<Badge variant="info">Info</Badge>);
    expect(screen.getByText('Info')).toHaveClass('bg-info/10');
  });

  it('should apply small size classes when size="sm"', () => {
    render(<Badge size="sm">Small</Badge>);

    const badge = screen.getByText('Small');
    expect(badge).toHaveClass('scale-95');
    expect(badge).toHaveClass('text-xs');
  });

  it('should merge additional className correctly', () => {
    render(<Badge className="custom-class">Custom</Badge>);

    expect(screen.getByText('Custom')).toHaveClass('custom-class');
  });

  it('should pass standard HTML attributes', () => {
    render(<Badge data-testid="custom-badge">Badge</Badge>);

    expect(screen.getByTestId('custom-badge')).toBeInTheDocument();
  });

  it('should forward ref to the span element', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Badge ref={ref}>Ref Badge</Badge>);

    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
    expect(ref.current?.tagName).toBe('SPAN');
  });
});
