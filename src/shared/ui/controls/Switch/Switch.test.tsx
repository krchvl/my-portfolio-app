import { createRef } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Switch } from './Switch';

describe('Switch', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render correctly with default attributes', () => {
    render(<Switch aria-label="Notifications" />);

    const switchElement = screen.getByRole('switch', { name: /notifications/i });
    expect(switchElement).toBeInTheDocument();
    expect(switchElement).not.toBeChecked();
    expect(switchElement).toHaveAttribute('aria-checked', 'false');
  });

  it('should toggle state and trigger onChange when clicked', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<Switch aria-label="Toggle dark mode" onChange={handleChange} />);
    const switchElement = screen.getByRole('switch', { name: /toggle dark mode/i });

    await user.click(switchElement);

    expect(switchElement).toBeChecked();
    expect(handleChange).toHaveBeenCalledTimes(1);

    await user.click(switchElement);

    expect(switchElement).not.toBeChecked();
    expect(handleChange).toHaveBeenCalledTimes(2);
  });

  it('should support defaultChecked prop', () => {
    render(<Switch aria-label="Active feature" defaultChecked />);

    const switchElement = screen.getByRole('switch', { name: /active feature/i });
    expect(switchElement).toBeChecked();
    expect(switchElement).toHaveAttribute('aria-checked', 'true');
  });

  it('should reflect controlled checked prop', () => {
    const { rerender } = render(
      <Switch aria-label="Controlled switch" checked={false} onChange={() => {}} />,
    );
    const switchElement = screen.getByRole('switch', { name: /controlled switch/i });

    expect(switchElement).not.toBeChecked();
    expect(switchElement).toHaveAttribute('aria-checked', 'false');

    rerender(<Switch aria-label="Controlled switch" checked={true} onChange={() => {}} />);

    expect(switchElement).toBeChecked();
    expect(switchElement).toHaveAttribute('aria-checked', 'true');
  });

  it('should not trigger onChange when disabled', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<Switch aria-label="Disabled option" disabled onChange={handleChange} />);
    const switchElement = screen.getByRole('switch', { name: /disabled option/i });

    expect(switchElement).toBeDisabled();

    await user.click(switchElement);

    expect(switchElement).not.toBeChecked();
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('should forward ref to the input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Switch ref={ref} aria-label="Ref test" />);

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current?.type).toBe('checkbox');
  });
});
