import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, fetchChannelIdentity, fetchScheduledVideos } from '../services/youtubeApi.js';

describe('youtubeApi service', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('maps HTTP 401, 403 quota, 403 forbidden, and 500 errors without retrying auth/quota', async () => {
    const nonRetryCases = [
      [401, { error: { errors: [{ reason: 'authError' }] } }, 'expired_token'],
      [403, { error: { errors: [{ reason: 'quotaExceeded' }] } }, 'quota_exceeded'],
      [403, { error: { errors: [{ reason: 'dailyLimitExceeded' }] } }, 'quota_exceeded'],
      [403, { error: { errors: [{ reason: 'forbidden' }] } }, 'forbidden'],
      [400, { error: { message: 'Bad request' } }, 'http_error']
    ];

    for (const [status, body, code] of nonRetryCases) {
      const fetchMock = vi.fn(async () => ({
        ok: false,
        status,
        json: async () => body
      }));
      vi.stubGlobal('fetch', fetchMock);
      await expect(fetchChannelIdentity('tok', { retryDelayMs: 0 })).rejects.toMatchObject({
        name: 'ApiError',
        code
      });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    }

    const serverErrMock = vi.fn(async () => ({
      ok: false,
      status: 500,
      json: async () => ({ error: { message: 'Server error' } })
    }));
    vi.stubGlobal('fetch', serverErrMock);
    await expect(
      fetchChannelIdentity('tok', { maxRetries: 2, retryDelayMs: 0 })
    ).rejects.toMatchObject({
      name: 'ApiError',
      code: 'http_error'
    });
    expect(serverErrMock).toHaveBeenCalledTimes(3);
  });

  it('retries network errors and succeeds when a retry returns 200', async () => {
    let calls = 0;
    const fetchMock = vi.fn(async () => {
      calls += 1;
      if (calls < 2) throw new TypeError('Failed to fetch');
      return {
        ok: true,
        status: 200,
        json: async () => ({
          items: [
            {
              id: 'UC1',
              snippet: { title: 'Sample Ch' },
              contentDetails: { relatedPlaylists: { uploads: 'UU1' } }
            }
          ]
        })
      };
    });
    vi.stubGlobal('fetch', fetchMock);

    const identity = await fetchChannelIdentity('tok', { maxRetries: 2, retryDelayMs: 0 });
    expect(identity.channelId).toBe('UC1');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toContain('fields=');
  });

  it('stops on caller abort without retrying', async () => {
    const controller = new AbortController();
    controller.abort();
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      fetchChannelIdentity('tok', { signal: controller.signal, retryDelayMs: 0 })
    ).rejects.toMatchObject({
      code: 'aborted'
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('throws no_channel when account has no YouTube channel', async () => {
    vi.stubGlobal('fetch', async () => ({
      ok: true,
      status: 200,
      json: async () => ({ items: [] })
    }));
    await expect(fetchChannelIdentity('tok', { retryDelayMs: 0 })).rejects.toBeInstanceOf(ApiError);
    await expect(fetchChannelIdentity('tok', { retryDelayMs: 0 })).rejects.toMatchObject({
      code: 'no_channel'
    });
  });

  it('paginates playlistItems, requests minimal fields, deduplicates IDs, and keeps only future scheduled videos', async () => {
    const now = new Date('2026-12-29T10:00:00Z');
    const urls = [];
    let call = 0;
    vi.stubGlobal('fetch', async (url) => {
      urls.push(String(url));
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
      now,
      { retryDelayMs: 0 }
    );

    expect(result.events).toHaveLength(1);
    expect(result.events[0].extendedProps.videoTitle).toBe('Future Video');
    expect(call).toBe(4);
    expect(urls.every((u) => u.includes('fields='))).toBe(true);
  });
});
