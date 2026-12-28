import { ERROR_MESSAGES } from '../constants/errors.js';
import { isFutureIsoDate } from '../utils/dates.js';
import { isAllowedStudioUrl, isAllowedThumbnailUrl } from '../utils/validation.js';

const API_BASE = 'https://www.googleapis.com/youtube/v3/';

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

async function apiGet(token, path, params) {
  assertOnline();

  const url = `${API_BASE}${path}?${new URLSearchParams(params)}`;
  let response;
  try {
    response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` }
    });
  } catch {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new ApiError('offline', ERROR_MESSAGES.offline);
    }
    throw new ApiError('network_error', ERROR_MESSAGES.network);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const reasons = (data?.error?.errors || []).map(err => err.reason);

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

    const message = data?.error?.message || `Request failed (HTTP ${response.status}).`;
    throw new ApiError('http_error', message);
  }

  return data || {};
}

function buildEvent(video, channelTitle, color, now) {
  const publishAt = video?.status?.publishAt;
  if (!isFutureIsoDate(publishAt, now)) return null;

  const studioUrl = `https://studio.youtube.com/video/${video.id}/edit`;
  if (!isAllowedStudioUrl(studioUrl)) return null;

  const thumbs = video?.snippet?.thumbnails || {};
  const rawThumb = thumbs.medium?.url || thumbs.default?.url || '';
  const thumbnail = isAllowedThumbnailUrl(rawThumb) ? rawThumb : '';
  const videoTitle = typeof video?.snippet?.title === 'string' ? video.snippet.title : 'Untitled video';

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

export async function fetchChannelIdentity(token) {
  const data = await apiGet(token, 'channels', {
    part: 'snippet,contentDetails',
    mine: 'true'
  });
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

export async function fetchScheduledVideos(token, channel, color, now = new Date()) {
  const events = [];
  const seenIds = new Set();
  let pageToken = '';

  do {
    const params = {
      part: 'contentDetails',
      maxResults: '50',
      playlistId: channel.uploadsPlaylistId
    };
    if (pageToken) params.pageToken = pageToken;

    const page = await apiGet(token, 'playlistItems', params);
    const items = Array.isArray(page.items) ? page.items : [];
    const ids = items
      .map(item => item?.contentDetails?.videoId)
      .filter(id => typeof id === 'string' && id.length > 0 && !seenIds.has(id));

    for (const id of ids) seenIds.add(id);

    if (ids.length) {
      const videosData = await apiGet(token, 'videos', {
        part: 'snippet,status',
        id: ids.join(',')
      });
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
