import { useContext } from 'react';
import { TimeZoneContext } from '../TimeZoneContext';

export function useTimeZone() {
  const context = useContext(TimeZoneContext);
  if (!context) {
    throw new Error('useTimeZone must be used within a TimeZoneProvider');
  }
  return context;
}
