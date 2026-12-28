import { SESSION_STORAGE_KEY } from '../constants/app.js';
import { isValidHexColor, sanitizeEvent } from '../utils/validation.js';

export function saveChannels(channels) {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(channels));
  } catch {
    // Ignore storage errors (private browsing restrictions or quota).
  }
}

export function clearChannels() {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export function restoreChannels(defaultColors, now = new Date()) {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      clearChannels();
      return [];
    }

    const seen = new Set();
    const restored = [];

    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      if (typeof entry.channelId !== 'string' || !entry.channelId) continue;
      if (seen.has(entry.channelId) || !Array.isArray(entry.events)) continue;

      const fallbackColor = defaultColors[restored.length % defaultColors.length];
      const color = isValidHexColor(entry.color) ? entry.color : fallbackColor;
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
