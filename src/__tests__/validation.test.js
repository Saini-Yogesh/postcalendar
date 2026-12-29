import { describe, expect, it } from 'vitest';
import {
  isAllowedSampleThumbnail,
  isAllowedStudioUrl,
  isAllowedThumbnailUrl,
  sanitizeEvent
} from '../utils/validation.js';

describe('validation utils', () => {
  it('validates YouTube Studio edit links strictly', () => {
    expect(isAllowedStudioUrl('https://studio.youtube.com/video/abc123_-X/edit')).toBe(true);
    expect(isAllowedStudioUrl('http://studio.youtube.com/video/abc123/edit')).toBe(false);
    expect(isAllowedStudioUrl('https://evil.example/video/abc123/edit')).toBe(false);
    expect(isAllowedStudioUrl('https://studio.youtube.com/channel/UC123')).toBe(false);
    expect(isAllowedStudioUrl('javascript:alert(1)')).toBe(false);
  });

  it('validates thumbnail URLs strictly', () => {
    expect(isAllowedThumbnailUrl('https://i.ytimg.com/vi/abc/mqdefault.jpg')).toBe(true);
    expect(isAllowedThumbnailUrl('https://ytimg.com/vi/abc/default.jpg')).toBe(true);
    expect(isAllowedThumbnailUrl('http://i.ytimg.com/vi/abc/mqdefault.jpg')).toBe(false);
    expect(isAllowedThumbnailUrl('https://evil-ytimg.com/a.jpg')).toBe(false);
    expect(isAllowedSampleThumbnail('data:image/svg+xml;charset=utf-8,%3Csvg%3E')).toBe(true);
    expect(isAllowedSampleThumbnail('https://i.ytimg.com/vi/abc/default.jpg')).toBe(false);
  });

  it('sanitizes restored session events and drops invalid, past, or sample entries', () => {
    const now = new Date('2026-12-29T10:00:00Z');
    const valid = {
      title: 'Video A (Ch)',
      start: '2026-12-30T10:00:00.000Z',
      color: '#6d6fe8',
      url: 'https://studio.youtube.com/video/vid123/edit',
      extendedProps: {
        videoTitle: 'Video A',
        channelTitle: 'Ch',
        thumbnail: 'https://i.ytimg.com/vi/vid123/mqdefault.jpg'
      }
    };

    expect(sanitizeEvent(valid, now, '#1b9e77')).toEqual(valid);
    expect(sanitizeEvent({ ...valid, start: '2026-12-28T10:00:00Z' }, now, '#1b9e77')).toBeNull();
    expect(
      sanitizeEvent({ ...valid, url: 'https://phish.example/video/1/edit' }, now, '#1b9e77')
    ).toBeNull();
    expect(
      sanitizeEvent(
        { ...valid, extendedProps: { ...valid.extendedProps, isSample: true } },
        now,
        '#1b9e77'
      )
    ).toBeNull();

    const cleanedThumb = sanitizeEvent(
      {
        ...valid,
        color: 'red',
        extendedProps: { ...valid.extendedProps, thumbnail: 'http://evil.example/x.png' }
      },
      now,
      '#1b9e77'
    );
    expect(cleanedThumb.color).toBe('#1b9e77');
    expect(cleanedThumb.extendedProps.thumbnail).toBe('');
  });
});
