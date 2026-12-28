import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, fetchChannelIdentity, fetchScheduledVideos } from '../services/youtubeApi.js';

describe('youtubeApi service', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('maps HTTP 401, 403 quota, 403 forbidden, and 500 errors accurately', async () => {
    const cases = [
      [401, { error: { errors: [{ reason: 'authError' }] } }, 'expired_token'],
      [403, { error: { errors: [{ reason: 'quotaExceeded' }] } }, 'quota_exceeded'],
      [403, { error: { errors: [{ reason: 'dailyLimitExceeded' }] } }, 'quota_exceeded'],
      [403, { error: { errors: [{ reason: 'forbidden' }] } }, 'forbidden'],
      [500, { error: { message: 'Server error' } }, 'http_error']
    ];

    for (const [status, body, code] of cases) {
      vi.stubGlobal('fetch', async () => ({
        ok: false,
        status,
        json: async () => body
      }));
      await expect(fetchChannelIdentity('tok')).rejects.toMatchObject({
        name: 'ApiError',
        code
      });
    }
  });

  it('throws no_channel when account has no YouTube channel', async () => {
    vi.stubGlobal('fetch', async () => ({
      ok: true,
      status: 200,
      json: async () => ({ items: [] })
    }));
    await expect(fetchChannelIdentity('tok')).rejects.toBeInstanceOf(ApiError);
    await expect(fetchChannelIdentity('tok')).rejects.toMatchObject({ code: 'no_channel' });
  });

  it('paginates playlistItems, deduplicates IDs, and keeps only future scheduled videos', async () => {
    const now = new Date('2026-12-29T10:00:00Z');
    let call = 0;
    vi.stubGlobal('fetch', async () => {
      call += 1;
      if (call === 1) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            items: [{ contentDetails: { videoId: 'v1' } }, { contentDetails: { videoId: 'v1' } }],
            nextPageToken: 'page-2'
          })
        };
      }
      if (call === 2) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            items: [
              {
                id: 'v1',
                snippet: {
                  title: 'Future Video',
                  thumbnails: { medium: { url: 'https://i.ytimg.com/vi/v1/mqdefault.jpg' } }
                },
                status: { publishAt: '2026-12-30T12:00:00Z' }
              }
            ]
          })
        };
      }
      if (call === 3) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            items: [{ contentDetails: { videoId: 'v2' } }, { contentDetails: { videoId: 'v3' } }]
          })
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          items: [
            { id: 'v2', snippet: { title: 'Draft' }, status: {} },
            { id: 'v3', snippet: { title: 'Past' }, status: { publishAt: '2026-12-28T12:00:00Z' } }
          ]
        })
      };
    });

    const result = await fetchScheduledVideos(
      'tok',
      { channelId: 'UC1', channelTitle: 'Sample Ch', uploadsPlaylistId: 'UU1' },
      '#6d6fe8',
      now
    );

    expect(result.events).toHaveLength(1);
    expect(result.events[0].extendedProps.videoTitle).toBe('Future Video');
    expect(call).toBe(4);
  });
});
