import { describe, expect, it } from 'vitest';
import { createSampleChannels } from '../services/sampleData.js';

describe('sampleData service', () => {
  it('generates two channels of future-only events across all four 6-hour blocks with no URLs', () => {
    const now = new Date('2026-12-29T10:00:00');
    const channels = createSampleChannels(['#6d6fe8', '#1b9e77'], 30, now);
    expect(channels).toHaveLength(2);

    const events = channels.flatMap((ch) => ch.events);
    expect(events.length).toBeGreaterThanOrEqual(116);

    const blocks = new Set();
    for (const ev of events) {
      expect(new Date(ev.start).getTime()).toBeGreaterThan(now.getTime());
      expect(ev.url).toBeUndefined();
      expect(ev.extendedProps.isSample).toBe(true);
      expect(ev.extendedProps.thumbnail.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
      blocks.add(Math.floor(new Date(ev.start).getHours() / 6));
    }

    expect([...blocks].sort()).toEqual([0, 1, 2, 3]);
  });
});
