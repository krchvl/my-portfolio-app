import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { formatDateToString, generateMonthGrid, generateWeekGrid } from './calendar';

describe('Calendar Utils', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 4, 15));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('formatDateToString', () => {
    it('should format date to YYYY-MM-DD string with zero padding', () => {
      const date = new Date(2026, 4, 5);
      expect(formatDateToString(date)).toBe('2026-05-05');
    });
  });

  describe('generateMonthGrid', () => {
    it('should always return a grid of 42 days', () => {
      const grid = generateMonthGrid(2026, 4);
      expect(grid).toHaveLength(42);
    });

    it('should start the grid on Monday when first day of month is not Sunday', () => {
      const grid = generateMonthGrid(2026, 4);
      expect(grid[0].dateString).toBe('2026-04-27');
      expect(grid[0].isCurrentMonth).toBe(false);
    });

    it('should handle months starting on Sunday correctly (startOffset branch)', () => {
      const grid = generateMonthGrid(2026, 2);

      expect(grid[0].dateString).toBe('2026-02-23');
      expect(grid[0].isCurrentMonth).toBe(false);
      expect(grid[6].dateString).toBe('2026-03-01');
      expect(grid[6].isCurrentMonth).toBe(true);
    });

    it('should correctly flag isToday for current date', () => {
      const grid = generateMonthGrid(2026, 4);
      const todayCell = grid.find((day) => day.dateString === '2026-05-15');

      expect(todayCell?.isToday).toBe(true);

      const otherCell = grid.find((day) => day.dateString === '2026-05-16');
      expect(otherCell?.isToday).toBe(false);
    });
  });

  describe('generateWeekGrid', () => {
    it('should return 7 days of the week starting from Monday', () => {
      const wednesday = new Date(2026, 4, 20);
      const week = generateWeekGrid(wednesday);

      expect(week).toHaveLength(7);
      expect(week[0].dateString).toBe('2026-05-18');
      expect(week[6].dateString).toBe('2026-05-24');
    });

    it('should correctly calculate Monday when passed date is Sunday', () => {
      const sunday = new Date(2026, 4, 24);
      const week = generateWeekGrid(sunday);

      expect(week[0].dateString).toBe('2026-05-18');
    });

    it('should correctly flag isToday in week grid', () => {
      const currentDate = new Date(2026, 4, 15);
      const week = generateWeekGrid(currentDate);

      const todayCell = week.find((day) => day.dateString === '2026-05-15');
      expect(todayCell?.isToday).toBe(true);
    });
  });
});
