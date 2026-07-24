import { createRef } from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Avatar } from './Avatar';

describe('Avatar', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render fallback text when src is not provided', () => {
    render(<Avatar fallback="JD" />);

    expect(screen.getByText('JD')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('should render image when valid src is provided', () => {
    render(<Avatar src="https://example.com/avatar.png" alt="John Doe" fallback="JD" />);

    const image = screen.getByRole('img', { name: /john doe/i });
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'https://example.com/avatar.png');
    expect(screen.queryByText('JD')).not.toBeInTheDocument();
  });

  it('should switch to fallback when image fails to load', () => {
    render(<Avatar src="https://example.com/broken-image.png" alt="John Doe" fallback="JD" />);

    const image = screen.getByRole('img', { name: /john doe/i });

    fireEvent.error(image);

    expect(screen.getByText('JD')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('should reset error state when src prop changes', () => {
    const { rerender } = render(
      <Avatar src="https://example.com/broken.png" alt="User Avatar" fallback="JD" />,
    );

    const image = screen.getByRole('img');
    fireEvent.error(image);

    expect(screen.getByText('JD')).toBeInTheDocument();

    rerender(
      <Avatar src="https://example.com/new-valid-image.png" alt="User Avatar" fallback="JD" />,
    );

    const newImage = screen.getByRole('img', { name: /user avatar/i });
    expect(newImage).toBeInTheDocument();
    expect(newImage).toHaveAttribute('src', 'https://example.com/new-valid-image.png');
    expect(screen.queryByText('JD')).not.toBeInTheDocument();
  });

  it('should apply invertOnDark class to image when specified', () => {
    render(<Avatar src="https://example.com/logo.png" alt="Logo" fallback="LG" invertOnDark />);

    const image = screen.getByRole('img');
    expect(image).toHaveClass('dark:invert');
  });

  it('should apply variant classes correctly', () => {
    const { container } = render(
      <Avatar fallback="AB" size="lg" shape="square" data-testid="avatar-container" />,
    );

    const avatar = container.firstChild as HTMLElement;
    expect(avatar).toHaveClass('size-16');
    expect(avatar).toHaveClass('rounded-ui');
  });

  it('should forward ref to the main wrapper element', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Avatar ref={ref} fallback="RF" />);

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});
