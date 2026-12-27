const YOUTUBE_READONLY_SCOPE = 'https://www.googleapis.com/auth/youtube.readonly';

// Access tokens live in memory only and are never persisted to storage.
const activeTokens = new Set();
const tokensByChannel = new Map();
let tokenClient = null;

function formatGisError(err) {
  if (err?.type === 'popup_closed') {
    return 'Sign-in popup was closed before finishing.';
  }
  if (err?.type === 'popup_failed_to_open') {
    return 'Sign-in popup was blocked by your browser. Allow popups for this site and try again.';
  }
  return `Sign-in could not start (${err?.type || 'unknown error'}). Please try again.`;
}

function formatOAuthError(response) {
  if (response.error === 'access_denied') {
    return 'Access was denied. Sign in again and grant read-only YouTube permission to view your schedule.';
  }
  return `Sign-in failed: ${response.error}`;
}

export function requestAccessToken({ clientId, prompt = 'select_account', onToken, onError }) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    onError('You appear to be offline. Check your connection and try again.');
    return false;
  }

  if (!window.google?.accounts?.oauth2?.initTokenClient) {
    onError('Google sign-in is still loading. Please wait a moment and try again.');
    return false;
  }

  if (!tokenClient) {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: YOUTUBE_READONLY_SCOPE,
      error_callback: err => {
        onError(formatGisError(err));
      },
      callback: response => {
        if (response?.error) {
          onError(formatOAuthError(response));
          return;
        }
        if (!response?.access_token) {
          onError('Google did not return an access token. Please try again.');
          return;
        }
        activeTokens.add(response.access_token);
        onToken(response.access_token);
      }
    });
  }

  tokenClient.requestAccessToken({ prompt });
  return true;
}

export function rememberChannelToken(channelId, token) {
  tokensByChannel.set(channelId, token);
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

export function hasActiveTokens() {
  return activeTokens.size > 0;
}

export function revokeAllTokens() {
  if (window.google?.accounts?.oauth2?.revoke) {
    for (const token of activeTokens) {
      window.google.accounts.oauth2.revoke(token, () => {});
    }
  }
  activeTokens.clear();
  tokensByChannel.clear();
}
