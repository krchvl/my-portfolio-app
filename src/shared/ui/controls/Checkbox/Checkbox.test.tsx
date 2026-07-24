import { createRef } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render correctly with label', () => {
    render(<Checkbox label="Accept terms" />);

    const checkbox = screen.getByRole('checkbox', { name: /accept terms/i });
    expect(checkbox).toBeInTheDocument();
    expect(checkbox).not.toBeChecked();
  });

  it('should toggle state when clicked', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<Checkbox label="Toggle me" onChange={handleChange} />);
    const checkbox = screen.getByRole('checkbox', { name: /toggle me/i });

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(handleChange).toHaveBeenCalledTimes(1);

    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
    expect(handleChange).toHaveBeenCalledTimes(2);
  });

  it('should work with defaultChecked prop', () => {
    render(<Checkbox label="Pre-checked" defaultChecked />);

    const checkbox = screen.getByRole('checkbox', { name: /pre-checked/i });
    expect(checkbox).toBeChecked();
  });

  it('should not trigger onChange when disabled', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<Checkbox label="Disabled option" disabled onChange={handleChange} />);
    const checkbox = screen.getByRole('checkbox', { name: /disabled option/i });

    expect(checkbox).toBeDisabled();

    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('should use custom id when provided', () => {
    render(<Checkbox label="Custom ID" id="custom-checkbox-id" />);

    const checkbox = screen.getByRole('checkbox', { name: /custom id/i });
    expect(checkbox).toHaveAttribute('id', 'custom-checkbox-id');
  });

  it('should generate default id via useId when id is not provided', () => {
    render(<Checkbox label="Auto ID" />);

    const checkbox = screen.getByRole('checkbox', { name: /auto id/i });
    expect(checkbox).toHaveAttribute('id');
    expect(checkbox.id).not.toBe('');
  });

  it('should forward ref to the input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox ref={ref} label="Ref test" />);

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current?.type).toBe('checkbox');
  });
});
