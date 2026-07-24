import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PeriodSelector from './PeriodSelector';

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    t: {
      dashboard: {
        periods: {
          title: 'Выбор периода',
        },
      },
    },
  }),
}));

vi.mock('@/shared/lib/period', () => ({
  getPeriodLabel: (period: string) => period,
}));

describe('PeriodSelector', () => {
  beforeEach(() => {
    cleanup();
  });

  it('should render all period options', () => {
    render(<PeriodSelector selected="1Д" onChange={vi.fn()} />);

    expect(screen.getByRole('tab', { name: '1Д' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: '1Н' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: '1М' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: '1Г' })).toBeInTheDocument();
  });

  it('should mark the selected period tab as active', () => {
    render(<PeriodSelector selected="1М" onChange={vi.fn()} />);

    const selectedTab = screen.getByRole('tab', { name: '1М' });
    const unselectedTab = screen.getByRole('tab', { name: '1Д' });

    const isSelected =
      selectedTab.getAttribute('aria-selected') === 'true' ||
      selectedTab.getAttribute('data-state') === 'active' ||
      selectedTab.getAttribute('data-selected') === 'true';

    const isUnselected =
      unselectedTab.getAttribute('aria-selected') === 'false' ||
      unselectedTab.getAttribute('data-state') === 'inactive' ||
      !unselectedTab.hasAttribute('aria-selected');

    expect(isSelected).toBe(true);
    expect(isUnselected).toBe(true);
  });

  it('should trigger onChange when clicking a different period tab', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<PeriodSelector selected="1Д" onChange={handleChange} />);

    const option1M = screen.getByRole('tab', { name: '1М' });
    await user.click(option1M);

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith('1М');
  });
});
