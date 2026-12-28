import { GOOGLE_CLIENT_ID } from './config.js';
import { ApiError, fetchChannelIdentity, fetchScheduledVideos } from './api.js';
import {
  forgetChannelToken,
  getChannelToken,
  rememberChannelToken,
  requestAccessToken,
  revokeAllTokens
} from './auth.js';
import { createCalendar, renderChannels } from './calendar.js';
import { setButtonsDisabled, setStatusMessage } from './dom.js';
import { createSampleChannels } from './sample.js';
import { clearChannels, restoreChannels, saveChannels } from './storage.js';

// Channel accent colors chosen for clear visibility as borders/tints in both light and dark themes.
const CHANNEL_COLORS = ['#6d6fe8', '#1b9e77', '#d95f82', '#c98a1c', '#2f89d6'];

const elements = {
  status: document.getElementById('status'),
  addBtn: document.getElementById('add-btn'),
  authLabel: document.getElementById('auth-label'),
  refreshBtn: document.getElementById('refresh-btn'),
  signoutBtn: document.getElementById('signout-btn'),
  emptyState: document.getElementById('empty-state'),
  calendar: document.getElementById('calendar')
};

const actionButtons = [elements.addBtn, elements.refreshBtn, elements.signoutBtn];

const state = {
  channels: [],
  sampleMode: false,
  busy: false,
  busyAction: null,
  calendar: null
};

const setStatus = (message, isError = false, link = null) => {
  elements.status.classList.toggle('is-sample', state.sampleMode && !isError);
  setStatusMessage(elements.status, message, isError, link);
};

function countEvents(channels) {
  return channels.reduce((sum, ch) => sum + ch.events.length, 0);
}

function showError(err, fallback) {
  if (err instanceof ApiError && err.code === 'quota_exceeded') {
    setStatus(err.message, true, { href: 'help.html#daily-limit', text: 'Learn more' });
    return;
  }
  setStatus(err instanceof Error ? err.message : fallback, true);
}

function updateUI() {
  const hasChannels = state.channels.length > 0;
  const hasTokens = hasChannels && state.channels.some(ch => Boolean(getChannelToken(ch.channelId)));

  elements.authLabel.textContent = hasChannels ? 'Add another channel' : 'Sign in with Google';
  elements.refreshBtn.hidden = !hasChannels || state.sampleMode;
  elements.signoutBtn.hidden = !hasChannels || state.sampleMode;

  const refreshHint = hasTokens ? 'Refresh scheduled videos' : 'Sign in again to refresh';
  elements.refreshBtn.setAttribute('title', refreshHint);
  elements.refreshBtn.setAttribute('aria-label', refreshHint);

  elements.addBtn.classList.toggle('is-loading', state.busy && state.busyAction === 'auth');
  elements.refreshBtn.classList.toggle('is-loading', state.busy && state.busyAction === 'refresh');

  elements.emptyState.hidden = !hasChannels || state.sampleMode || countEvents(state.channels) > 0;

  setButtonsDisabled(actionButtons, state.busy);
}

function setBusy(busy, action = null) {
  state.busy = busy;
  state.busyAction = busy ? action : null;
  updateUI();
}

function upsertChannel(updated) {
  const index = state.channels.findIndex(ch => ch.channelId === updated.channelId);
  if (index >= 0) {
    state.channels[index] = updated;
  } else {
    state.channels.push(updated);
  }
  saveChannels(state.channels);
  renderChannels(state.calendar, state.channels);
}

async function handleAccessToken(token) {
  if (state.busy) return;
  setBusy(true, 'auth');
  setStatus('Loading scheduled videos…');

  try {
    const identity = await fetchChannelIdentity(token);
    const existing = state.channels.find(ch => ch.channelId === identity.channelId);
    const color = existing
      ? existing.color
      : CHANNEL_COLORS[state.channels.length % CHANNEL_COLORS.length];

    const channelData = await fetchScheduledVideos(token, identity, color);
    // Strict separation: clear sample mode before rendering real data.
    if (state.sampleMode) {
      state.sampleMode = false;
    }
    rememberChannelToken(identity.channelId, token);
    upsertChannel(channelData);

    const verb = existing ? 'Updated' : 'Loaded';
    setStatus(`${verb} ${channelData.channelTitle}: ${channelData.events.length} scheduled`);
  } catch (err) {
    showError(err, 'Unexpected error while loading channel.');
  } finally {
    setBusy(false);
  }
}

async function handleRefresh() {
  if (state.busy || state.channels.length === 0) return;

  const refreshable = state.channels
    .map(ch => ({ channel: ch, token: getChannelToken(ch.channelId) }))
    .filter(item => Boolean(item.token));

  if (refreshable.length === 0) {
    setStatus('Session was restored from this tab. Sign in again to fetch fresh data.', false);
    return;
  }

  setBusy(true, 'refresh');
  setStatus('Refreshing scheduled videos…');

  let updatedCount = 0;
  let needsSignIn = false;
  let lastError = null;

  for (const { channel, token } of refreshable) {
    try {
      const identity = await fetchChannelIdentity(token);
      const channelData = await fetchScheduledVideos(token, identity, channel.color);
      upsertChannel(channelData);
      updatedCount += 1;
    } catch (err) {
      if (err instanceof ApiError && err.code === 'expired_token') {
        forgetChannelToken(channel.channelId);
        needsSignIn = true;
      }
      lastError = err;
    }
  }

  setBusy(false);

  if (lastError) {
    if (needsSignIn) {
      setStatus('Your Google session expired. Sign in again to refresh.', true);
    } else {
      showError(lastError, 'Unexpected error while refreshing.');
    }
    return;
  }

  const skipped = state.channels.length - refreshable.length;
  const total = countEvents(state.channels);
  setStatus(
    skipped > 0
      ? `Refreshed ${updatedCount} channel(s): ${total} scheduled. Sign in again to refresh the rest.`
      : `Refreshed ${updatedCount} channel(s): ${total} scheduled.`
  );
}

function handleAddClick() {
  if (state.busy) return;
  if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.includes('YOUR_CLIENT_ID')) {
    setStatus('App is not configured with a Google Client ID yet.', true);
    return;
  }

  requestAccessToken({
    clientId: GOOGLE_CLIENT_ID,
    prompt: 'select_account',
    onToken: token => {
      void handleAccessToken(token);
    },
    onError: message => {
      setStatus(message, true);
      updateUI();
    }
  });
}

function showSampleData(message = 'Sample data — sign in to see yours.') {
  state.sampleMode = true;
  renderChannels(state.calendar, createSampleChannels(CHANNEL_COLORS, 30));
  updateUI();
  setStatus(message);
}

function handleSignOut() {
  if (state.busy) return;
  revokeAllTokens();
  state.channels = [];
  clearChannels();
  showSampleData('Signed out. Showing sample data.');
}

function init() {
  try {
    state.calendar = createCalendar(elements.calendar, {
      onSampleSignIn: handleAddClick
    });
  } catch (err) {
    setStatus(err instanceof Error ? err.message : 'Could not initialize calendar.', true);
    elements.addBtn.disabled = true;
    return;
  }

  const restored = restoreChannels(CHANNEL_COLORS);
  if (restored.length > 0) {
    state.channels = restored;
    state.sampleMode = false;
    renderChannels(state.calendar, state.channels);
    setStatus(`Restored ${restored.length} channel(s): ${countEvents(restored)} scheduled`);
  } else {
    showSampleData();
  }

  elements.addBtn.addEventListener('click', handleAddClick);
  elements.refreshBtn.addEventListener('click', () => {
    void handleRefresh();
  });
  elements.signoutBtn.addEventListener('click', handleSignOut);

  updateUI();
}

init();
