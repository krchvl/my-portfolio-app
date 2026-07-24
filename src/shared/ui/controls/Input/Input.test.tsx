import { createRef } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IMaskInput } from 'react-imask';
import { Input } from './Input';

describe('Input', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render input element correctly', () => {
    render(<Input placeholder="Enter your text" />);

    const input = screen.getByPlaceholderText('Enter your text');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('type', 'text');
  });

  it('should handle user typing', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<Input placeholder="Search" onChange={handleChange} />);
    const input = screen.getByPlaceholderText('Search');

    await user.type(input, 'Hello');

    expect(input).toHaveValue('Hello');
    expect(handleChange).toHaveBeenCalledTimes(5);
  });

  it('should render left and right icons when provided', () => {
    render(
      <Input
        placeholder="With icons"
        leftIcon={<span data-testid="left-icon">L</span>}
        rightIcon={<span data-testid="right-icon">R</span>}
      />,
    );

    const input = screen.getByPlaceholderText('With icons');

    expect(screen.getByTestId('left-icon')).toBeInTheDocument();
    expect(screen.getByTestId('right-icon')).toBeInTheDocument();
    expect(input).toHaveClass('pl-10');
  });

  it('should apply error styles when error prop is true', () => {
    render(<Input placeholder="Error input" error />);

    const input = screen.getByPlaceholderText('Error input');
    expect(input).toHaveClass('border-danger');
  });

  it('should render as a custom component via "as" prop', () => {
    render(<Input as={IMaskInput} mask="+7 (000) 000-00-00" placeholder="Phone number" />);

    const input = screen.getByPlaceholderText('Phone number');
    expect(input).toBeInTheDocument();
  });

  it('should apply size and variant classes', () => {
    render(<Input placeholder="Custom styles" size="sm" variant="filled" />);

    const input = screen.getByPlaceholderText('Custom styles');
    expect(input).toHaveClass('h-8');
    expect(input).toHaveClass('bg-surface-secondary');
  });

  it('should be disabled when disabled prop is true', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<Input placeholder="Disabled input" disabled onChange={handleChange} />);
    const input = screen.getByPlaceholderText('Disabled input');

    expect(input).toBeDisabled();

    await user.type(input, 'Test');
    expect(input).toHaveValue('');
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('should forward ref to the input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} placeholder="Ref test" />);

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current?.placeholder).toBe('Ref test');
  });
});
