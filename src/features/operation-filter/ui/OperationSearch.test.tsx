import { forwardRef, type ReactNode, type InputHTMLAttributes } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { OperationSearch } from './OperationSearch';

const mockOnChange = vi.hoisted(() => vi.fn());

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      operations: {
        searchPlaceholder: 'Поиск операций...',
      },
    },
  }),
}));

interface InputMockProps extends InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: ReactNode;
  variant?: string;
}

vi.mock('@/shared/ui/controls', () => ({
  Input: forwardRef<HTMLInputElement, InputMockProps>(({ leftIcon, ...props }, ref) => (
    <div>
      {leftIcon && <div data-testid="left-icon">{leftIcon}</div>}
      <input ref={ref} {...props} />
    </div>
  )),
}));

describe('OperationSearch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('should render with default localized placeholder', () => {
    render(<OperationSearch value="" onChange={mockOnChange} />);

    const input = screen.getByPlaceholderText('Поиск операций...');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('type', 'search');
  });

  it('should render with custom placeholder when provided', () => {
    render(<OperationSearch value="" onChange={mockOnChange} placeholder="Кастомный поиск..." />);

    expect(screen.getByPlaceholderText('Кастомный поиск...')).toBeInTheDocument();
  });

  it('should display the current value', () => {
    render(<OperationSearch value="Apple" onChange={mockOnChange} />);

    const input = screen.getByRole('searchbox') as HTMLInputElement;
    expect(input.value).toBe('Apple');
  });

  it('should call onChange with typed string when input value changes', () => {
    render(<OperationSearch value="" onChange={mockOnChange} />);

    const input = screen.getByRole('searchbox');
    fireEvent.change(input, { target: { value: 'TSLA' } });

    expect(mockOnChange).toHaveBeenCalledTimes(1);
    expect(mockOnChange).toHaveBeenCalledWith('TSLA');
  });

  it('should render search icon inside the input', () => {
    render(<OperationSearch value="" onChange={mockOnChange} />);

    expect(screen.getByTestId('left-icon')).toBeInTheDocument();
  });
});
