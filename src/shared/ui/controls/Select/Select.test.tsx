import { createRef } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Select } from './Select';

describe('Select', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render select with options correctly', () => {
    render(
      <Select aria-label="Select role">
        <option value="user">User</option>
        <option value="admin">Admin</option>
      </Select>,
    );

    const select = screen.getByRole('combobox', { name: /select role/i });
    expect(select).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(2);
  });

  it('should change value when option is selected', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Select aria-label="Choose country" onChange={handleChange}>
        <option value="us">United States</option>
        <option value="de">Germany</option>
        <option value="jp">Japan</option>
      </Select>,
    );

    const select = screen.getByRole('combobox', { name: /choose country/i });

    await user.selectOptions(select, 'de');

    expect(select).toHaveValue('de');
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it('should render with initial defaultValue', () => {
    render(
      <Select aria-label="Theme select" defaultValue="dark">
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </Select>,
    );

    const select = screen.getByRole('combobox', { name: /theme select/i });
    expect(select).toHaveValue('dark');
  });

  it('should not allow selection when disabled', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Select aria-label="Disabled select" disabled onChange={handleChange}>
        <option value="1">Option 1</option>
        <option value="2">Option 2</option>
      </Select>,
    );

    const select = screen.getByRole('combobox', { name: /disabled select/i });
    expect(select).toBeDisabled();

    await user.selectOptions(select, '2');
    expect(select).toHaveValue('1');
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('should pass HTML select attributes properly', () => {
    render(
      <Select id="user-role-select" name="role" aria-label="Role select">
        <option value="editor">Editor</option>
      </Select>,
    );

    const select = screen.getByRole('combobox', { name: /role select/i });
    expect(select).toHaveAttribute('id', 'user-role-select');
    expect(select).toHaveAttribute('name', 'role');
  });

  it('should forward ref to the select element', () => {
    const ref = createRef<HTMLSelectElement>();

    render(
      <Select ref={ref} aria-label="Ref test">
        <option value="val">Value</option>
      </Select>,
    );

    expect(ref.current).toBeInstanceOf(HTMLSelectElement);
    expect(ref.current?.tagName).toBe('SELECT');
  });
});
