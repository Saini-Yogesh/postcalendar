const SESSION_KEY = 'yt_schedule_session_v1';
const STUDIO_VIDEO_PATH = /^\/video\/[A-Za-z0-9_-]{1,64}\/edit$/;
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export function isAllowedStudioUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'studio.youtube.com' &&
      STUDIO_VIDEO_PATH.test(parsed.pathname)
    );
  } catch {
    return false;
  }
}

export function isAllowedThumbnailUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    return (
      parsed.protocol === 'https:' &&
      (host === 'ytimg.com' || host.endsWith('.ytimg.com'))
    );
  } catch {
    return false;
  }
}

function sanitizeEvent(raw, now, fallbackColor) {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.start !== 'string') return null;

  const startDate = new Date(raw.start);
  if (Number.isNaN(startDate.getTime()) || startDate <= now) return null;
  if (!isAllowedStudioUrl(raw.url)) return null;

  const props = raw.extendedProps && typeof raw.extendedProps === 'object' ? raw.extendedProps : {};
  const videoTitle = typeof props.videoTitle === 'string' ? props.videoTitle : (typeof raw.title === 'string' ? raw.title : 'Untitled video');
  const channelTitle = typeof props.channelTitle === 'string' ? props.channelTitle : '';
  const thumbnail = isAllowedThumbnailUrl(props.thumbnail) ? props.thumbnail : '';
  const color = typeof raw.color === 'string' && HEX_COLOR.test(raw.color) ? raw.color : fallbackColor;

  return {
    title: typeof raw.title === 'string' ? raw.title : `${videoTitle} (${channelTitle})`,
    start: startDate.toISOString(),
    color,
    url: raw.url,
    extendedProps: {
      thumbnail,
      videoTitle,
      channelTitle
    }
  };
}

export function saveChannels(channels) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(channels));
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions or quota)
  }
}

export function restoreChannels(defaultColors) {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      clearChannels();
      return [];
    }

    const now = new Date();
    const seen = new Set();
    const restored = [];

    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      if (typeof entry.channelId !== 'string' || !entry.channelId) continue;
      if (seen.has(entry.channelId) || !Array.isArray(entry.events)) continue;

      const fallbackColor = defaultColors[restored.length % defaultColors.length];
      const color = typeof entry.color === 'string' && HEX_COLOR.test(entry.color) ? entry.color : fallbackColor;
      const channelTitle = typeof entry.channelTitle === 'string' ? entry.channelTitle : '';

      const events = [];
      for (const rawEvent of entry.events) {
        const clean = sanitizeEvent(rawEvent, now, color);
        if (clean) events.push(clean);
      }

      seen.add(entry.channelId);
      restored.push({
        channelId: entry.channelId,
        channelTitle,
        color,
        events
      });
    }

    if (restored.length) {
      saveChannels(restored);
    } else {
      clearChannels();
    }
    return restored;
  } catch {
    clearChannels();
    return [];
  }
}

export function clearChannels() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}
