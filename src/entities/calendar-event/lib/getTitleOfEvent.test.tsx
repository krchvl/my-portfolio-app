import { describe, it, expect } from 'vitest';
import { getTitleOfEvent } from './getTitleOfEvent';
import type { AssetDetails } from '@/entities/asset';
import type { CalendarEvent } from '../';
import type { Dictionary } from '@/shared/lib/localization';

describe('getTitleOfEvent', () => {
  const mockDict = {
    calendar: {
      typeNames: {
        coupons: 'Coupon',
        dividends: 'Dividend',
        reports: 'Report',
        meetings: 'Meeting',
        ipo: 'IPO',
      },
    },
  } as unknown as Dictionary;

  const mockAsset = {
    name: 'Apple Inc.',
  } as unknown as AssetDetails;

  it('should return empty string if data is missing', () => {
    const event = { type: 'dividend' } as CalendarEvent;
    const result = getTitleOfEvent(null as unknown as AssetDetails, mockDict, event);
    expect(result).toBe('');
  });

  it('should return correct title for coupon', () => {
    const event = { type: 'coupon' } as CalendarEvent;
    const result = getTitleOfEvent(mockAsset, mockDict, event);
    expect(result).toBe('Coupon Apple Inc.');
  });

  it('should return correct title for dividend', () => {
    const event = { type: 'dividend' } as CalendarEvent;
    const result = getTitleOfEvent(mockAsset, mockDict, event);
    expect(result).toBe('Dividend Apple Inc.');
  });

  it('should return correct title for report', () => {
    const event = { type: 'report' } as CalendarEvent;
    const result = getTitleOfEvent(mockAsset, mockDict, event);
    expect(result).toBe('Report Apple Inc.');
  });

  it('should return correct title for meeting', () => {
    const event = { type: 'meeting' } as CalendarEvent;
    const result = getTitleOfEvent(mockAsset, mockDict, event);
    expect(result).toBe('Meeting Apple Inc.');
  });

  it('should return correct title for ipo', () => {
    const event = { type: 'ipo' } as CalendarEvent;
    const result = getTitleOfEvent(mockAsset, mockDict, event);
    expect(result).toBe('IPO Apple Inc.');
  });
});
