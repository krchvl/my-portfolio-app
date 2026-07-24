import { createRef } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RadioGroup } from './RadioGroup';
import { RadioGroupItem } from './RadioGroupItem';

describe('RadioGroup', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render correctly with radio options', () => {
    render(
      <RadioGroup value="option-1">
        <RadioGroupItem value="option-1">Option 1</RadioGroupItem>
        <RadioGroupItem value="option-2">Option 2</RadioGroupItem>
      </RadioGroup>,
    );

    const group = screen.getByRole('radiogroup');
    const option1 = screen.getByRole('radio', { name: /option 1/i });
    const option2 = screen.getByRole('radio', { name: /option 2/i });

    expect(group).toBeInTheDocument();
    expect(option1).toHaveAttribute('aria-checked', 'true');
    expect(option2).toHaveAttribute('aria-checked', 'false');
  });

  it('should trigger onValueChange when clicking an unchecked option', async () => {
    const handleValueChange = vi.fn();
    const user = userEvent.setup();

    render(
      <RadioGroup value="option-1" onValueChange={handleValueChange}>
        <RadioGroupItem value="option-1">Option 1</RadioGroupItem>
        <RadioGroupItem value="option-2">Option 2</RadioGroupItem>
      </RadioGroup>,
    );

    const option2 = screen.getByRole('radio', { name: /option 2/i });
    await user.click(option2);

    expect(handleValueChange).toHaveBeenCalledTimes(1);
    expect(handleValueChange).toHaveBeenCalledWith('option-2');
  });

  it('should not trigger onValueChange when clicking an already checked option', async () => {
    const handleValueChange = vi.fn();
    const user = userEvent.setup();

    render(
      <RadioGroup value="option-1" onValueChange={handleValueChange}>
        <RadioGroupItem value="option-1">Option 1</RadioGroupItem>
      </RadioGroup>,
    );

    const option1 = screen.getByRole('radio', { name: /option 1/i });
    await user.click(option1);

    expect(handleValueChange).not.toHaveBeenCalled();
  });

  it('should trigger custom onClick on RadioGroupItem', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(
      <RadioGroup>
        <RadioGroupItem value="option-1" onClick={handleClick}>
          Option 1
        </RadioGroupItem>
      </RadioGroup>,
    );

    const option1 = screen.getByRole('radio', { name: /option 1/i });
    await user.click(option1);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should pass name to hidden radio inputs', () => {
    render(
      <RadioGroup name="custom-group-name" value="option-1">
        <RadioGroupItem value="option-1">Option 1</RadioGroupItem>
      </RadioGroup>,
    );

    const hiddenInput = screen.getByRole('radio', { name: /option 1/i }).querySelector('input');
    expect(hiddenInput).toHaveAttribute('name', 'custom-group-name');
  });

  it('should throw an error when RadioGroupItem is rendered outside RadioGroup', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      render(<RadioGroupItem value="standalone">Standalone</RadioGroupItem>);
    }).toThrow('RadioGroup components must be used within a <RadioGroup /> container');

    consoleErrorSpy.mockRestore();
  });

  it('should forward refs correctly', () => {
    const groupRef = createRef<HTMLDivElement>();
    const itemRef = createRef<HTMLButtonElement>();

    render(
      <RadioGroup ref={groupRef}>
        <RadioGroupItem ref={itemRef} value="option-1">
          Option 1
        </RadioGroupItem>
      </RadioGroup>,
    );

    expect(groupRef.current).toBeInstanceOf(HTMLDivElement);
    expect(itemRef.current).toBeInstanceOf(HTMLButtonElement);
  });
});
