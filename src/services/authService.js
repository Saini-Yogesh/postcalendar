import { YOUTUBE_READONLY_SCOPE } from '../constants/app.js';
import { ERROR_MESSAGES } from '../constants/errors.js';

// Legacy key removed on load so older tabs never retain tokens in sessionStorage.
const LEGACY_TOKEN_STORAGE_KEY = 'postcalendar_tokens_v1';

// Access tokens stay in memory only and are never written to browser storage or cookies.
const activeTokens = new Set();
const tokensByChannel = new Map();
let tokenClient = null;
let latestOnToken = null;
let latestOnError = null;
let nextAuthId = 0;
let activeAuthId = null;

export function cleanupLegacyStoredTokens() {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors (private browsing restrictions).
  }
}

cleanupLegacyStoredTokens();

function formatGisError(err) {
  if (err?.type === 'popup_closed') return ERROR_MESSAGES.popupClosed;
  if (err?.type === 'popup_failed_to_open') return ERROR_MESSAGES.popupBlocked;
  return `Sign-in could not start (${err?.type || 'unknown error'}). Please try again.`;
}

function formatOAuthError(response) {
  if (response.error === 'access_denied') return ERROR_MESSAGES.accessDenied;
  return `Sign-in failed: ${response.error}`;
}

export function cancelPendingAuth() {
  activeAuthId = null;
  latestOnToken = null;
  latestOnError = null;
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

  const requestId = ++nextAuthId;
  activeAuthId = requestId;
  latestOnToken = onToken;
  latestOnError = onError;

  const isCurrent = () => activeAuthId === requestId;

  if (!tokenClient) {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: YOUTUBE_READONLY_SCOPE,
      error_callback: (err) => {
        if (activeAuthId === null) return;
        const handler = latestOnError;
        cancelPendingAuth();
        handler?.(formatGisError(err));
      },
      callback: (response) => {
        if (activeAuthId === null) return;
        const onTok = latestOnToken;
        const onErr = latestOnError;
        cancelPendingAuth();

        if (response?.error) {
          onErr?.(formatOAuthError(response));
          return;
        }
        if (!response?.access_token) {
          onErr?.(ERROR_MESSAGES.missingToken);
          return;
        }
        activeTokens.add(response.access_token);
        onTok?.(response.access_token);
      }
    });
  }

  try {
    tokenClient.requestAccessToken({ prompt });
  } catch {
    if (isCurrent()) {
      cancelPendingAuth();
      onError('Sign-in could not start. Please try again.');
    }
    return false;
  }
  return true;
}

export function rememberChannelToken(channelId, token) {
  tokensByChannel.set(channelId, token);
  activeTokens.add(token);
}

export function forgetChannelToken(channelId) {
  const token = tokensByChannel.get(channelId);
  tokensByChannel.delete(channelId);
  if (token) {
    const stillUsed = [...tokensByChannel.values()].includes(token);
    if (!stillUsed) activeTokens.delete(token);
  }
}

export function getChannelToken(channelId) {
  return tokensByChannel.get(channelId) || null;
}

export function revokeAllTokens() {
  cancelPendingAuth();
  if (typeof window !== 'undefined' && window.google?.accounts?.oauth2?.revoke) {
    for (const token of activeTokens) {
      window.google.accounts.oauth2.revoke(token, () => {});
    }
  }
  activeTokens.clear();
  tokensByChannel.clear();
  cleanupLegacyStoredTokens();
}
