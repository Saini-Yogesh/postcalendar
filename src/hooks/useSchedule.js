import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHANNEL_COLORS, HELP_URL_DAILY_LIMIT } from '../constants/app.js';
import { ERROR_MESSAGES } from '../constants/errors.js';
import { countScheduledEvents, getChannelColor, upsertChannelList } from '../features/channels/channelUtils.js';
import {
  cancelPendingAuth,
  forgetChannelToken,
  getChannelToken,
  rememberChannelToken,
  requestAccessToken,
  revokeAllTokens
} from '../services/authService.js';
import { createSampleChannels } from '../services/sampleData.js';
import { clearChannels, restoreChannels, saveChannels } from '../services/storageService.js';
import { ApiError, fetchChannelIdentity, fetchScheduledVideos } from '../services/youtubeApi.js';

const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

function loadInitialState() {
  const restored = restoreChannels(CHANNEL_COLORS);
  if (restored.length > 0) {
    return {
      channels: restored,
      sampleMode: false,
      status: {
        message: `Restored ${restored.length} channel(s): ${countScheduledEvents(restored)} scheduled`,
        isError: false,
        link: null
      }
    };
  }
  return {
    channels: [],
    sampleMode: true,
    status: {
      message: 'Sample data — sign in to see yours.',
      isError: false,
      link: null
    }
  };
}

export function useSchedule() {
  const initial = useMemo(() => loadInitialState(), []);
  const [channels, setChannels] = useState(initial.channels);
  const [sampleMode, setSampleMode] = useState(initial.sampleMode);
  const [status, setStatus] = useState(initial.status);
  const [busyAction, setBusyAction] = useState(null);
  const busyRef = useRef(false);
  const sessionGenRef = useRef(0);
  const focusTimerRef = useRef(null);
  const removeFocusListenerRef = useRef(null);

  const clearPopupWatch = useCallback(() => {
    if (focusTimerRef.current !== null) {
      window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = null;
    }
    if (removeFocusListenerRef.current) {
      removeFocusListenerRef.current();
      removeFocusListenerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearPopupWatch(), [clearPopupWatch]);

  const sampleChannels = useMemo(
    () => (sampleMode ? createSampleChannels(CHANNEL_COLORS) : []),
    [sampleMode]
  );

  const showError = useCallback((err, fallback) => {
    if (err instanceof ApiError && err.code === 'quota_exceeded') {
      setStatus({
        message: err.message,
        isError: true,
        link: { href: HELP_URL_DAILY_LIMIT, text: 'Learn more' }
      });
      return;
    }
    setStatus({
      message: err instanceof Error ? err.message : fallback,
      isError: true,
      link: null
    });
  }, []);

  const handleAccessToken = useCallback(
    async token => {
      clearPopupWatch();
      const gen = sessionGenRef.current;
      busyRef.current = true;
      setBusyAction('auth');
      setStatus({ message: 'Loading scheduled videos…', isError: false, link: null });

      try {
        const identity = await fetchChannelIdentity(token);
        if (gen !== sessionGenRef.current) return;
        const color = getChannelColor(channels, identity.channelId);
        const channelData = await fetchScheduledVideos(token, identity, color);
        if (gen !== sessionGenRef.current) return;

        rememberChannelToken(identity.channelId, token);
        setSampleMode(false);
        setChannels(prev => {
          const exists = prev.some(ch => ch.channelId === channelData.channelId);
          const next = upsertChannelList(prev, channelData);
          saveChannels(next);
          setStatus({
            message: `${exists ? 'Updated' : 'Loaded'} ${channelData.channelTitle}: ${channelData.events.length} scheduled`,
            isError: false,
            link: null
          });
          return next;
        });
      } catch (err) {
        if (gen !== sessionGenRef.current) return;
        showError(err, 'Unexpected error while loading channel.');
      } finally {
        if (gen === sessionGenRef.current) {
          busyRef.current = false;
          setBusyAction(null);
        }
      }
    },
    [channels, clearPopupWatch, showError]
  );

  const handleSignIn = useCallback(() => {
    if (busyRef.current) return;
    if (!CLIENT_ID || CLIENT_ID.includes('YOUR_CLIENT_ID')) {
      setStatus({ message: ERROR_MESSAGES.missingClientId, isError: true, link: null });
      return;
    }

    clearPopupWatch();
    busyRef.current = true;
    setBusyAction('auth');

    // If a browser closes the Google popup without firing error_callback,
    // returning focus to this tab cancels the pending request so the user can retry.
    const onWindowFocus = () => {
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
      focusTimerRef.current = window.setTimeout(() => {
        focusTimerRef.current = null;
        if (removeFocusListenerRef.current) {
          removeFocusListenerRef.current();
          removeFocusListenerRef.current = null;
        }
        cancelPendingAuth();
        if (busyRef.current) {
          busyRef.current = false;
          setBusyAction(null);
          setStatus({
            message: 'Sign-in was cancelled. Click Sign in with Google to try again.',
            isError: true,
            link: null
          });
        }
      }, 500);
    };
    window.addEventListener('focus', onWindowFocus);
    removeFocusListenerRef.current = () => {
      window.removeEventListener('focus', onWindowFocus);
    };

    const started = requestAccessToken({
      clientId: CLIENT_ID,
      prompt: 'select_account',
      onToken: token => {
        void handleAccessToken(token);
      },
      onError: message => {
        clearPopupWatch();
        busyRef.current = false;
        setBusyAction(null);
        setStatus({ message, isError: true, link: null });
      }
    });

    if (!started) {
      clearPopupWatch();
      busyRef.current = false;
      setBusyAction(null);
    }
  }, [clearPopupWatch, handleAccessToken]);

  const handleRefresh = useCallback(async () => {
    if (busyRef.current || channels.length === 0) return;

    const refreshable = channels
      .map(ch => ({ channel: ch, token: getChannelToken(ch.channelId) }))
      .filter(item => Boolean(item.token));

    if (refreshable.length === 0) {
      setStatus({
        message: 'Session was restored from this tab. Sign in again to fetch fresh data.',
        isError: false,
        link: null
      });
      return;
    }

    busyRef.current = true;
    setBusyAction('refresh');
    setStatus({ message: 'Refreshing scheduled videos…', isError: false, link: null });

    let updatedCount = 0;
    let needsSignIn = false;
    let lastError = null;
    let latestChannels = channels;

    for (const { channel, token } of refreshable) {
      try {
        const identity = await fetchChannelIdentity(token);
        const channelData = await fetchScheduledVideos(token, identity, channel.color);
        latestChannels = upsertChannelList(latestChannels, channelData);
        saveChannels(latestChannels);
        setChannels(latestChannels);
        updatedCount += 1;
      } catch (err) {
        if (err instanceof ApiError && err.code === 'expired_token') {
          forgetChannelToken(channel.channelId);
          needsSignIn = true;
        }
        lastError = err;
      }
    }

    busyRef.current = false;
    setBusyAction(null);

    if (lastError) {
      if (needsSignIn) {
        setStatus({ message: ERROR_MESSAGES.expiredToken, isError: true, link: null });
      } else {
        showError(lastError, 'Unexpected error while refreshing.');
      }
      return;
    }

    const skipped = latestChannels.length - refreshable.length;
    const total = countScheduledEvents(latestChannels);
    setStatus({
      message:
        skipped > 0
          ? `Refreshed ${updatedCount} channel(s): ${total} scheduled. Sign in again to refresh the rest.`
          : `Refreshed ${updatedCount} channel(s): ${total} scheduled.`,
      isError: false,
      link: null
    });
  }, [channels, showError]);

  const handleSignOut = useCallback(() => {
    if (busyRef.current) return;
    sessionGenRef.current += 1;
    clearPopupWatch();
    revokeAllTokens();
    clearChannels();
    setChannels([]);
    setSampleMode(true);
    setStatus({
      message: 'Signed out. Showing sample data.',
      isError: false,
      link: null
    });
  }, [clearPopupWatch]);

  const hasChannels = channels.length > 0;
  const hasRefreshToken = useMemo(
    () => hasChannels && channels.some(ch => Boolean(getChannelToken(ch.channelId))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hasChannels, channels, busyAction]
  );

  const visibleChannels = sampleMode ? sampleChannels : channels;
  const events = useMemo(() => visibleChannels.flatMap(ch => ch.events), [visibleChannels]);
  const showEmptyState = hasChannels && !sampleMode && events.length === 0;

  return {
    events,
    hasChannels,
    hasRefreshToken,
    sampleMode,
    showEmptyState,
    status,
    busyAction,
    isBusy: busyAction !== null,
    handleSignIn,
    handleRefresh,
    handleSignOut
  };
}
