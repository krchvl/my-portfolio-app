import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import type { InputHTMLAttributes } from 'react';
import { CalendarCategoriesFilter } from './CalendarCategoriesFilter';

const mockOnChange = vi.hoisted(() => vi.fn());

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      calendar: {
        categories: {
          title: 'Categories',
        },
      },
    },
  }),
}));

vi.mock('../model/types', () => ({
  getEventCategories: () => [
    { id: 'dividend', label: 'Dividends', color: 'green-500' },
    { id: 'coupon', label: 'Coupons', color: 'blue-500' },
    { id: 'report', label: 'Reports', color: 'amber-500' },
  ],
}));

interface SwitchMockProps extends InputHTMLAttributes<HTMLInputElement> {
  checked?: boolean;
}

vi.mock('@/shared/ui/controls', () => ({
  Switch: ({ checked, onChange, ...props }: SwitchMockProps) => (
    <input type="checkbox" role="switch" checked={checked} onChange={onChange} {...props} />
  ),
}));

describe('CalendarCategoriesFilter', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('should render categories title and all category items', () => {
    render(<CalendarCategoriesFilter selectedTypes={[]} onChange={mockOnChange} />);

    expect(screen.getByText('Categories')).toBeInTheDocument();
    expect(screen.getByText('Dividends')).toBeInTheDocument();
    expect(screen.getByText('Coupons')).toBeInTheDocument();
    expect(screen.getByText('Reports')).toBeInTheDocument();
  });

  it('should check all switches when selectedTypes is empty', () => {
    render(<CalendarCategoriesFilter selectedTypes={[]} onChange={mockOnChange} />);

    const switches = screen.getAllByRole('switch');
    expect(switches).toHaveLength(3);
    switches.forEach((switchEl) => {
      expect(switchEl).toBeChecked();
    });
  });

  it('should set checked state based on selectedTypes when selectedTypes is not empty', () => {
    render(<CalendarCategoriesFilter selectedTypes={['dividend']} onChange={mockOnChange} />);

    const switches = screen.getAllByRole('switch');
    expect(switches[0]).toBeChecked();
    expect(switches[1]).not.toBeChecked();
    expect(switches[2]).not.toBeChecked();
  });

  it('should call onChange with added category ID when toggling switch on', () => {
    render(<CalendarCategoriesFilter selectedTypes={['dividend']} onChange={mockOnChange} />);

    const switches = screen.getAllByRole('switch');
    fireEvent.click(switches[1]);

    expect(mockOnChange).toHaveBeenCalledWith(['dividend', 'coupon']);
  });

  it('should call onChange without category ID when toggling switch off', () => {
    render(
      <CalendarCategoriesFilter selectedTypes={['dividend', 'coupon']} onChange={mockOnChange} />,
    );

    const switches = screen.getAllByRole('switch');
    fireEvent.click(switches[0]);

    expect(mockOnChange).toHaveBeenCalledWith(['coupon']);
  });

  it('should apply custom className when provided', () => {
    const { container } = render(
      <CalendarCategoriesFilter
        selectedTypes={[]}
        onChange={mockOnChange}
        className="custom-filter-class"
      />,
    );

    expect(container.firstChild).toHaveClass('custom-filter-class');
  });
});
