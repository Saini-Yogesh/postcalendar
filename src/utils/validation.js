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
    return parsed.protocol === 'https:' && (host === 'ytimg.com' || host.endsWith('.ytimg.com'));
  } catch {
    return false;
  }
}

export function isAllowedSampleThumbnail(rawUrl) {
  return typeof rawUrl === 'string' && rawUrl.startsWith('data:image/svg+xml;charset=utf-8,');
}

export function isValidHexColor(value) {
  return typeof value === 'string' && HEX_COLOR.test(value);
}

export function sanitizeEvent(raw, now, fallbackColor) {
  if (!raw || typeof raw !== 'object' || typeof raw.start !== 'string') return null;

  const startDate = new Date(raw.start);
  if (Number.isNaN(startDate.getTime()) || startDate <= now) return null;
  if (!isAllowedStudioUrl(raw.url)) return null;

  const props = raw.extendedProps && typeof raw.extendedProps === 'object' ? raw.extendedProps : {};
  if (props.isSample === true) return null;

  const videoTitle =
    typeof props.videoTitle === 'string'
      ? props.videoTitle
      : typeof raw.title === 'string'
        ? raw.title
        : 'Untitled video';
  const channelTitle = typeof props.channelTitle === 'string' ? props.channelTitle : '';
  const thumbnail = isAllowedThumbnailUrl(props.thumbnail) ? props.thumbnail : '';
  const color = isValidHexColor(raw.color) ? raw.color : fallbackColor;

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
