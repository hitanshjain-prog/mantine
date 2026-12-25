/**
 * @jest-environment ./jest.timezone-environment.ts
 * @timezone Asia/Tokyo
 */

import { ScheduleEventData } from '../../types';
import { expandRecurringEvents } from './expand-recurring-events';

function getStarts(rrule: string) {
  const event: ScheduleEventData = {
    id: 'series-1',
    title: 'Standup',
    start: '2026-02-16 08:00:00',
    end: '2026-02-16 08:30:00',
    color: 'blue',
    recurrence: { rrule },
  };

  return expandRecurringEvents({
    events: [event],
    rangeStart: '2026-02-16 00:00:00',
    rangeEnd: '2026-02-28 23:59:59',
  }).map((item) => item.start);
}

describe('@mantine/schedule/expand-recurring-events time zone', () => {
  it('includes the occurrence that starts exactly at UTC UNTIL', () => {
    // 2026-02-17 23:00 UTC is 2026-02-18 08:00 in Tokyo
    expect(getStarts('FREQ=DAILY;UNTIL=20260217T230000Z')).toStrictEqual([
      '2026-02-16 08:00:00',
      '2026-02-17 08:00:00',
      '2026-02-18 08:00:00',
    ]);
  });

  it('excludes occurrences that start after UTC UNTIL', () => {
    expect(getStarts('FREQ=DAILY;UNTIL=20260217T225959Z')).toStrictEqual([
      '2026-02-16 08:00:00',
      '2026-02-17 08:00:00',
    ]);
  });

  it('reads UNTIL without the UTC designator as local time', () => {
    expect(getStarts('FREQ=DAILY;UNTIL=20260218T080000')).toStrictEqual([
      '2026-02-16 08:00:00',
      '2026-02-17 08:00:00',
      '2026-02-18 08:00:00',
    ]);
  });
});
