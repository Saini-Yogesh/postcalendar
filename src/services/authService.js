import { TOKEN_STORAGE_KEY, YOUTUBE_READONLY_SCOPE } from '../constants/app.js';
import { ERROR_MESSAGES } from '../constants/errors.js';

// Access tokens are kept in memory and per-tab sessionStorage so Refresh works after reload.
// They are never written to localStorage or cookies, and clear on tab close or Sign out.
const activeTokens = new Set();
const tokensByChannel = new Map();
let tokenClient = null;
let latestOnToken = null;
let latestOnError = null;

function saveTokens() {
  try {
    const entries = {};
    for (const [channelId, token] of tokensByChannel.entries()) {
      entries[channelId] = token;
    }
    sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage errors (private browsing restrictions or quota).
  }
}

function clearStoredTokens() {
  try {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

function loadStoredTokens() {
  try {
    const raw = sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      clearStoredTokens();
      return;
    }
    for (const [channelId, token] of Object.entries(parsed)) {
      if (
        typeof channelId === 'string' &&
        channelId.length > 0 &&
        typeof token === 'string' &&
        token.length > 0 &&
        token.length < 4096
      ) {
        tokensByChannel.set(channelId, token);
        activeTokens.add(token);
      }
    }
  } catch {
    clearStoredTokens();
  }
}

loadStoredTokens();

function formatGisError(err) {
  if (err?.type === 'popup_closed') return ERROR_MESSAGES.popupClosed;
  if (err?.type === 'popup_failed_to_open') return ERROR_MESSAGES.popupBlocked;
  return `Sign-in could not start (${err?.type || 'unknown error'}). Please try again.`;
}

function formatOAuthError(response) {
  if (response.error === 'access_denied') return ERROR_MESSAGES.accessDenied;
  return `Sign-in failed: ${response.error}`;
}

export function requestAccessToken({ clientId, prompt = 'select_account', onToken, onError }) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    onError(ERROR_MESSAGES.offline);
    return false;
  }

  if (!window.google?.accounts?.oauth2?.initTokenClient) {
    onError(ERROR_MESSAGES.gisLoading);
    return false;
  }

  latestOnToken = onToken;
  latestOnError = onError;

  if (!tokenClient) {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: YOUTUBE_READONLY_SCOPE,
      error_callback: err => {
        latestOnError?.(formatGisError(err));
      },
      callback: response => {
        if (response?.error) {
          latestOnError?.(formatOAuthError(response));
          return;
        }
        if (!response?.access_token) {
          latestOnError?.(ERROR_MESSAGES.missingToken);
          return;
        }
        activeTokens.add(response.access_token);
        latestOnToken?.(response.access_token);
      }
    });
  }

  tokenClient.requestAccessToken({ prompt });
  return true;
}

export function rememberChannelToken(channelId, token) {
  tokensByChannel.set(channelId, token);
  activeTokens.add(token);
  saveTokens();
}

export function forgetChannelToken(channelId) {
  const token = tokensByChannel.get(channelId);
  tokensByChannel.delete(channelId);
  if (token) {
    const stillUsed = [...tokensByChannel.values()].includes(token);
    if (!stillUsed) activeTokens.delete(token);
  }
  if (tokensByChannel.size > 0) saveTokens();
  else clearStoredTokens();
}

export function getChannelToken(channelId) {
  return tokensByChannel.get(channelId) || null;
}

export function revokeAllTokens() {
  if (window.google?.accounts?.oauth2?.revoke) {
    for (const token of activeTokens) {
      window.google.accounts.oauth2.revoke(token, () => {});
    }
  }
  activeTokens.clear();
  tokensByChannel.clear();
  clearStoredTokens();
}
