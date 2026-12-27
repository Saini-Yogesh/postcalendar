import { isAllowedStudioUrl, isAllowedThumbnailUrl } from './storage.js';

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
    throw new ApiError('offline', 'You appear to be offline. Check your connection and try again.');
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
      throw new ApiError('offline', 'You appear to be offline. Check your connection and try again.');
    }
    throw new ApiError('network_error', 'Could not reach YouTube. Check your connection and try again.');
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
      throw new ApiError('expired_token', 'Your Google session expired. Sign in again to refresh.');
    }
    if (
      response.status === 403 &&
      (reasons.includes('quotaExceeded') || reasons.includes('dailyLimitExceeded'))
    ) {
      throw new ApiError(
        'quota_exceeded',
        'YouTube API daily quota has been used up. Please try again tomorrow.'
      );
    }
    if (response.status === 403) {
      throw new ApiError(
        'forbidden',
        'Access to YouTube data was denied. Sign in again and grant read-only permission.'
      );
    }

    const message = data?.error?.message || `YouTube request failed (HTTP ${response.status}).`;
    throw new ApiError('http_error', message);
  }

  return data || {};
}

function buildEvent(video, channelTitle, color, now) {
  const publishAt = video?.status?.publishAt;
  if (!publishAt) return null;

  const publishDate = new Date(publishAt);
  if (Number.isNaN(publishDate.getTime()) || publishDate <= now) return null;

  const studioUrl = `https://studio.youtube.com/video/${video.id}/edit`;
  if (!isAllowedStudioUrl(studioUrl)) return null;

  const thumbs = video?.snippet?.thumbnails || {};
  const rawThumb = thumbs.medium?.url || thumbs.default?.url || '';
  const thumbnail = isAllowedThumbnailUrl(rawThumb) ? rawThumb : '';
  const videoTitle = typeof video?.snippet?.title === 'string' ? video.snippet.title : 'Untitled video';

  return {
    title: `${videoTitle} (${channelTitle})`,
    start: publishDate.toISOString(),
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
    throw new ApiError('no_channel', 'No YouTube channel was found on this Google account.');
  }
  const uploadsPlaylistId = channel.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId) {
    throw new ApiError('no_channel', 'Could not find the uploads playlist for this YouTube channel.');
  }
  return {
    channelId: channel.id,
    channelTitle: typeof channel.snippet?.title === 'string' ? channel.snippet.title : 'YouTube channel',
    uploadsPlaylistId
  };
}

export async function fetchScheduledVideos(token, channel, color) {
  const now = new Date();
  const events = [];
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
      .filter(id => typeof id === 'string' && id.length > 0);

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
