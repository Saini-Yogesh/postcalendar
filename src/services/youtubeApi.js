import { ERROR_MESSAGES } from '../constants/errors.js';
import { isFutureIsoDate } from '../utils/dates.js';
import { isAllowedStudioUrl, isAllowedThumbnailUrl } from '../utils/validation.js';

const API_BASE = 'https://www.googleapis.com/youtube/v3/';
const DEFAULT_TIMEOUT_MS = 15000;
const DEFAULT_MAX_RETRIES = 2;
const DEFAULT_RETRY_DELAY_MS = 300;

const FIELDS_CHANNELS = 'items(id,snippet/title,contentDetails/relatedPlaylists/uploads)';
const FIELDS_PLAYLIST_ITEMS = 'nextPageToken,items(contentDetails/videoId)';
const FIELDS_VIDEOS =
  'items(id,snippet(title,thumbnails(medium/url,default/url)),status/publishAt)';

export class ApiError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

function assertOnline() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new ApiError('offline', ERROR_MESSAGES.offline);
  }
}

function wait(ms, signal) {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (signal) signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new ApiError('aborted', 'Request cancelled.'));
    };
    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }
  });
}

async function fetchWithTimeout(url, token, timeoutMs, callerSignal) {
  const controller = new AbortController();
  let timedOut = false;

  const onCallerAbort = () => controller.abort();
  if (callerSignal) {
    if (callerSignal.aborted) {
      throw new ApiError('aborted', 'Request cancelled.');
    }
    callerSignal.addEventListener('abort', onCallerAbort, { once: true });
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal
    });
  } catch (err) {
    if (callerSignal?.aborted) {
      throw new ApiError('aborted', 'Request cancelled.');
    }
    if (timedOut || err?.name === 'AbortError') {
      throw new ApiError('timeout', 'Request timed out. Please try again.');
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new ApiError('offline', ERROR_MESSAGES.offline);
    }
    throw new ApiError('network_error', ERROR_MESSAGES.network);
  } finally {
    clearTimeout(timer);
    if (callerSignal) callerSignal.removeEventListener('abort', onCallerAbort);
  }
}

async function apiGet(token, path, params, options = {}) {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
  const retryDelayMs = options.retryDelayMs ?? DEFAULT_RETRY_DELAY_MS;
  const signal = options.signal;

  const url = `${API_BASE}${path}?${new URLSearchParams(params)}`;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    assertOnline();

    let response;
    try {
      response = await fetchWithTimeout(url, token, timeoutMs, signal);
    } catch (err) {
      const canRetry =
        (err.code === 'network_error' || err.code === 'timeout') &&
        attempt < maxRetries &&
        !signal?.aborted;
      if (canRetry) {
        await wait(retryDelayMs * 2 ** attempt, signal);
        continue;
      }
      throw err;
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      const reasons = (data?.error?.errors || []).map((err) => err.reason);

      if (response.status === 401 || reasons.includes('authError')) {
        throw new ApiError('expired_token', ERROR_MESSAGES.expiredToken);
      }
      if (
        response.status === 403 &&
        (reasons.includes('quotaExceeded') || reasons.includes('dailyLimitExceeded'))
      ) {
        throw new ApiError('quota_exceeded', ERROR_MESSAGES.quotaExceeded);
      }
      if (response.status === 403) {
        throw new ApiError('forbidden', ERROR_MESSAGES.forbidden);
      }

      if (response.status >= 500 && response.status <= 599 && attempt < maxRetries) {
        await wait(retryDelayMs * 2 ** attempt, signal);
        continue;
      }

      const message = data?.error?.message || `Request failed (HTTP ${response.status}).`;
      throw new ApiError('http_error', message);
    }

    return data || {};
  }

  throw new ApiError('network_error', ERROR_MESSAGES.network);
}

function buildEvent(video, channelTitle, color, now) {
  const publishAt = video?.status?.publishAt;
  if (!isFutureIsoDate(publishAt, now)) return null;

  const studioUrl = `https://studio.youtube.com/video/${video.id}/edit`;
  if (!isAllowedStudioUrl(studioUrl)) return null;

  const thumbs = video?.snippet?.thumbnails || {};
  const rawThumb = thumbs.medium?.url || thumbs.default?.url || '';
  const thumbnail = isAllowedThumbnailUrl(rawThumb) ? rawThumb : '';
  const videoTitle =
    typeof video?.snippet?.title === 'string' ? video.snippet.title : 'Untitled video';

  return {
    title: `${videoTitle} (${channelTitle})`,
    start: new Date(publishAt).toISOString(),
    color,
    url: studioUrl,
    extendedProps: {
      thumbnail,
      videoTitle,
      channelTitle
    }
  };
}

export async function fetchChannelIdentity(token, options = {}) {
  const data = await apiGet(
    token,
    'channels',
    {
      part: 'snippet,contentDetails',
      mine: 'true',
      fields: FIELDS_CHANNELS
    },
    options
  );
  const channel = data.items?.[0];
  if (!channel || !channel.id) {
    throw new ApiError('no_channel', ERROR_MESSAGES.noChannel);
  }
  const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId) {
    throw new ApiError('no_channel', ERROR_MESSAGES.noUploadsPlaylist);
  }
  return {
    channelId: channel.id,
    channelTitle: typeof channel.snippet?.title === 'string' ? channel.snippet.title : 'Channel',
    uploadsPlaylistId
  };
}

export async function fetchScheduledVideos(token, channel, color, now = new Date(), options = {}) {
  const events = [];
  const seenIds = new Set();
  let pageToken = '';

  do {
    const params = {
      part: 'contentDetails',
      maxResults: '50',
      playlistId: channel.uploadsPlaylistId,
      fields: FIELDS_PLAYLIST_ITEMS
    };
    if (pageToken) params.pageToken = pageToken;

    const page = await apiGet(token, 'playlistItems', params, options);
    const items = Array.isArray(page.items) ? page.items : [];
    const ids = items
      .map((item) => item?.contentDetails?.videoId)
      .filter((id) => typeof id === 'string' && id.length > 0 && !seenIds.has(id));

    for (const id of ids) seenIds.add(id);

    if (ids.length) {
      const videosData = await apiGet(
        token,
        'videos',
        {
          part: 'snippet,status',
          id: ids.join(','),
          fields: FIELDS_VIDEOS
        },
        options
      );
      const videos = Array.isArray(videosData.items) ? videosData.items : [];
      for (const video of videos) {
        const event = buildEvent(video, channel.channelTitle, color, now);
        if (event) events.push(event);
      }
    }

    pageToken = typeof page.nextPageToken === 'string' ? page.nextPageToken : '';
  } while (pageToken);

  return {
    channelId: channel.channelId,
    channelTitle: channel.channelTitle,
    color,
    events
  };
}
