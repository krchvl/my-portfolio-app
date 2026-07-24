import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AssetAvatar } from './AssetAvatar';

describe('AssetAvatar', () => {
  it('renders correct first letter as fallback from name', () => {
    render(<AssetAvatar category="shares" name="Apple" />);

    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('applies correct background color class for each category', () => {
    const { container, rerender } = render(<AssetAvatar category="shares" name="Shares" />);
    expect(container.firstChild).toHaveClass('bg-emerald-500');

    rerender(<AssetAvatar category="etf" name="ETF" />);
    expect(container.firstChild).toHaveClass('bg-sky-500');

    rerender(<AssetAvatar category="bonds" name="Bonds" />);
    expect(container.firstChild).toHaveClass('bg-amber-500');

    rerender(<AssetAvatar category="currency" name="Currency" />);
    expect(container.firstChild).toHaveClass('bg-purple-500');
  });

  it('applies correct font size class for size variants', () => {
    const { container, rerender } = render(
      <AssetAvatar category="shares" name="Small" size="sm" />,
    );
    expect(container.firstChild).toHaveClass('text-xs');

    rerender(<AssetAvatar category="shares" name="Medium" size="md" />);
    expect(container.firstChild).toHaveClass('text-base');

    rerender(<AssetAvatar category="shares" name="Large" size="lg" />);
    expect(container.firstChild).toHaveClass('text-h1');
  });

  it('merges custom className properly', () => {
    const { container } = render(
      <AssetAvatar category="shares" name="Custom" className="my-custom-class" />,
    );

    expect(container.firstChild).toHaveClass('my-custom-class');
  });

  it('forwards ref to the underlying element', () => {
    const ref = createRef<HTMLDivElement>();
    render(<AssetAvatar ref={ref} category="shares" name="RefTest" />);

    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('DIV');
  });
});
