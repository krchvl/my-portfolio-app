import React, { type ReactNode } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { NotificationFilters } from './NotificationFilters';

const mockOnCategoryChange = vi.hoisted(() => vi.fn());
const mockOnStatusChange = vi.hoisted(() => vi.fn());

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      notifications: {
        tabs: {
          all: 'All Categories',
        },
        select: {
          title: 'Filter categories',
          all: 'All Statuses',
          unread: 'Unread',
          read: 'Read',
        },
      },
    },
  }),
}));

vi.mock('../model/filterSchema', () => ({
  NOTIFICATION_FILTER_TYPES: ['all', 'finance', 'system'],
}));

vi.mock('@/entities/notification', () => ({
  getNotificationStyles: (cat: string) => ({
    label: `${cat.charAt(0).toUpperCase() + cat.slice(1)} Label`,
  }),
}));

interface TabsMockProps {
  value?: string;
  onValueChange?: (value: string) => void;
  children?: ReactNode;
}

interface TabsListMockProps {
  label?: string;
  onValueChange?: (value: string) => void;
  children?: ReactNode;
}

interface TabsTriggerMockProps {
  value: string;
  onValueChange?: (value: string) => void;
  children?: ReactNode;
}

vi.mock('@/shared/ui/layout', () => ({
  Tabs: ({ onValueChange, children }: TabsMockProps) => (
    <div data-testid="tabs">
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<TabsListMockProps>, { onValueChange })
          : child,
      )}
    </div>
  ),
  TabsList: ({ label, onValueChange, children }: TabsListMockProps) => (
    <div data-testid="tabs-list" aria-label={label}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<TabsTriggerMockProps>, { onValueChange })
          : child,
      )}
    </div>
  ),
  TabsTrigger: ({ value, onValueChange, children }: TabsTriggerMockProps) => (
    <button data-testid={`tab-trigger-${value}`} onClick={() => onValueChange?.(value)}>
      {children}
    </button>
  ),
}));

interface SelectMockProps {
  value?: string;
  onChange?: (e: { target: { value: string } }) => void;
  children?: ReactNode;
}

vi.mock('@/shared/ui/controls', () => ({
  Select: ({ value, onChange, children }: SelectMockProps) => (
    <select
      data-testid="status-select"
      value={value}
      onChange={(e) => onChange?.({ target: { value: e.target.value } })}
    >
      {children}
    </select>
  ),
}));

describe('NotificationFilters', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('should render category tabs and status select options with localized labels', () => {
    render(
      <NotificationFilters
        activeCategory="all"
        activeStatus="all"
        onCategoryChange={mockOnCategoryChange}
        onStatusChange={mockOnStatusChange}
      />,
    );

    expect(screen.getByTestId('tab-trigger-all')).toHaveTextContent('All Categories');
    expect(screen.getByTestId('tab-trigger-finance')).toHaveTextContent('Finance Label');
    expect(screen.getByTestId('tab-trigger-system')).toHaveTextContent('System Label');

    const select = screen.getByTestId('status-select') as HTMLSelectElement;
    expect(select.value).toBe('all');

    expect(screen.getByRole('option', { name: 'All Statuses' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Unread' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Read' })).toBeInTheDocument();
  });

  it('should trigger onCategoryChange callback when tab is clicked', () => {
    render(
      <NotificationFilters
        activeCategory="all"
        activeStatus="all"
        onCategoryChange={mockOnCategoryChange}
        onStatusChange={mockOnStatusChange}
      />,
    );

    fireEvent.click(screen.getByTestId('tab-trigger-finance'));

    expect(mockOnCategoryChange).toHaveBeenCalledWith('finance');
  });

  it('should trigger onStatusChange callback when status option is selected', () => {
    render(
      <NotificationFilters
        activeCategory="all"
        activeStatus="all"
        onCategoryChange={mockOnCategoryChange}
        onStatusChange={mockOnStatusChange}
      />,
    );

    const select = screen.getByTestId('status-select');
    fireEvent.change(select, { target: { value: 'unread' } });

    expect(mockOnStatusChange).toHaveBeenCalledWith('unread');
  });

  it('should apply custom className', () => {
    const { container } = render(
      <NotificationFilters
        activeCategory="all"
        activeStatus="all"
        onCategoryChange={mockOnCategoryChange}
        onStatusChange={mockOnStatusChange}
        className="custom-filter-class"
      />,
    );

    expect(container.firstChild).toHaveClass('custom-filter-class');
  });
});
