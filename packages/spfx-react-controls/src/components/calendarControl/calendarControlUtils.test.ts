import { describe, expect, it } from 'vitest';

import { enUS, pt } from 'date-fns/locale';
import {
  formatCalendarEventDate,
  resolveCalendarInitialDate,
} from './calendarControlUtils';

describe('resolveCalendarInitialDate', () => {
  it('returns a copy of a valid default date', () => {
    const defaultDate = new Date(2026, 8, 11, 18, 0);
    const resolvedDate = resolveCalendarInitialDate(defaultDate);

    expect(resolvedDate).not.toBe(defaultDate);
    expect(resolvedDate.getTime()).toBe(defaultDate.getTime());
  });

  it('uses the fallback for an invalid default date', () => {
    const fallbackDate = new Date(2026, 7, 26, 12, 0);

    expect(
      resolveCalendarInitialDate(new Date(Number.NaN), fallbackDate).getTime(),
    ).toBe(fallbackDate.getTime());
  });
});

describe('formatCalendarEventDate', () => {
  const instant = '2026-09-11T10:00:00Z';

  it('formats the same instant in the requested user time-zone', () => {
    expect(
      formatCalendarEventDate(
        instant,
        'America/New_York',
        'yyyy-MM-dd HH:mm',
        enUS,
      ),
    ).toBe('2026-09-11 06:00');
    expect(
      formatCalendarEventDate(
        instant,
        'Europe/Lisbon',
        'yyyy-MM-dd HH:mm',
        enUS,
      ),
    ).toBe('2026-09-11 11:00');
  });

  it('uses the requested locale for date labels', () => {
    expect(
      formatCalendarEventDate(instant, 'Europe/Lisbon', 'MMMM', pt),
    ).toBe('setembro');
  });
});
