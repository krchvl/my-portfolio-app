import { type CalendarEvent } from './types';

export const getMockCalendarEvents = (): CalendarEvent[] => [
  {
    id: '1',
    assetId: '5',
    type: 'report',
    date: '2026-07-10',
    time: '10:00',
  },
  {
    id: '2',
    assetId: '3',
    type: 'meeting',
    date: '2026-07-14',
    time: '12:30',
  },
  {
    id: '3',
    assetId: '7',
    type: 'coupon',
    date: '2026-07-17',
    time: '09:00',
    amount: 720,
  },
  {
    id: '4',
    assetId: '14',
    type: 'report',
    date: '2026-07-22',
    time: '18:00',
  },
  {
    id: '5',
    assetId: '4',
    type: 'report',
    date: '2026-08-05',
    time: '10:00',
  },
  {
    id: '6',
    assetId: '10',
    type: 'dividend',
    date: '2026-06-25',
    time: '11:00',
    amount: 450,
  },
  {
    id: '7',
    assetId: '10',
    type: 'meeting',
    date: '2026-07-07',
    time: '11:00',
  },
  {
    id: '8',
    assetId: '12',
    type: 'ipo',
    date: '2026-07-07',
    time: '15:00',
  },
];
