import { describe, expect, it } from 'vitest';
import { formatRelativeCue, getTargetScrollTime, isFutureIsoDate } from '../utils/dates.js';

describe('dates utils', () => {
  it('accepts only valid future ISO dates', () => {
    const now = new Date('2026-12-29T10:00:00Z');
    expect(isFutureIsoDate('2026-12-29T10:01:00Z', now)).toBe(true);
    expect(isFutureIsoDate('2026-12-29T10:00:00Z', now)).toBe(false);
    expect(isFutureIsoDate('2026-12-29T09:59:00Z', now)).toBe(false);
    expect(isFutureIsoDate('not-a-date', now)).toBe(false);
    expect(isFutureIsoDate(null, now)).toBe(false);
  });

  it('formats relative cues for upcoming videos', () => {
    const now = new Date('2026-12-29T10:00:00');
    expect(formatRelativeCue(new Date('2026-12-29T10:25:00'), now)).toBe('In 25m');
    expect(formatRelativeCue(new Date('2026-12-29T13:00:00'), now)).toBe('Today · 3h');
    expect(formatRelativeCue(new Date('2026-12-30T09:00:00'), now)).toBe('Tomorrow');
    expect(formatRelativeCue(new Date('2027-01-03T09:00:00'), now)).toBe('');
    expect(formatRelativeCue(new Date('2026-12-29T09:00:00'), now)).toBe('');
  });

  it('scrolls near now when today is in range, otherwise to earliest event', () => {
    const start = new Date('2026-12-29T00:00:00');
    const end = new Date('2027-01-05T00:00:00');
    const now = new Date('2026-12-29T14:30:00');
    expect(getTargetScrollTime(start, end, [], now)).toBe('13:30:00');

    const futureStart = new Date('2027-01-05T00:00:00');
    const futureEnd = new Date('2027-01-12T00:00:00');
    const events = [
      { start: new Date('2027-01-06T09:30:00') },
      { start: new Date('2027-01-07T07:45:00') }
    ];
    expect(getTargetScrollTime(futureStart, futureEnd, events, now)).toBe('07:30:00');
    expect(getTargetScrollTime(futureStart, futureEnd, [], now)).toBe('08:00:00');
  });
});
