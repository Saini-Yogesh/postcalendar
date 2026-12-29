import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHANNEL_COLORS, HELP_URL_DAILY_LIMIT } from '../constants/app.js';
import { ERROR_MESSAGES } from '../constants/errors.js';
import {
  countScheduledEvents,
  getChannelColor,
  upsertChannelList
} from '../features/channels/channelUtils.js';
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

  const channelsRef = useRef(initial.channels);
  const busyRef = useRef(false);
  const sessionGenRef = useRef(0);
  const requestAbortRef = useRef(null);
  const focusTimerRef = useRef(null);
  const removeFocusListenerRef = useRef(null);

  const abortInFlight = useCallback(() => {
    if (requestAbortRef.current) {
      requestAbortRef.current.abort();
      requestAbortRef.current = null;
    }
  }, []);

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

  useEffect(() => {
    return () => {
      clearPopupWatch();
      abortInFlight();
    };
  }, [abortInFlight, clearPopupWatch]);

  const sampleChannels = useMemo(
    () => (sampleMode ? createSampleChannels(CHANNEL_COLORS) : []),
    [sampleMode]
  );

  const showError = useCallback((err, fallback) => {
    if (err instanceof ApiError && err.code === 'aborted') return;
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
    async (token) => {
      clearPopupWatch();
      abortInFlight();

      const gen = sessionGenRef.current;
      const controller = new AbortController();
      requestAbortRef.current = controller;
      busyRef.current = true;
      setBusyAction('auth');
      setStatus({ message: 'Loading scheduled videos…', isError: false, link: null });

      try {
        const identity = await fetchChannelIdentity(token, { signal: controller.signal });
        if (gen !== sessionGenRef.current || controller.signal.aborted) return;

        const current = channelsRef.current;
        const color = getChannelColor(current, identity.channelId);
        const channelData = await fetchScheduledVideos(token, identity, color, new Date(), {
          signal: controller.signal
        });
        if (gen !== sessionGenRef.current || controller.signal.aborted) return;

        rememberChannelToken(identity.channelId, token);
        const exists = current.some((ch) => ch.channelId === channelData.channelId);
        const next = upsertChannelList(current, channelData);
        channelsRef.current = next;
        saveChannels(next);
        setSampleMode(false);
        setChannels(next);
        setStatus({
          message: `${exists ? 'Updated' : 'Loaded'} ${channelData.channelTitle}: ${channelData.events.length} scheduled`,
          isError: false,
          link: null
        });
      } catch (err) {
        if (gen !== sessionGenRef.current || controller.signal.aborted) return;
        showError(err, 'Unexpected error while loading channel.');
      } finally {
        if (requestAbortRef.current === controller) requestAbortRef.current = null;
        if (gen === sessionGenRef.current) {
          busyRef.current = false;
          setBusyAction(null);
        }
      }
    },
    [abortInFlight, clearPopupWatch, showError]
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
      onToken: (token) => {
        void handleAccessToken(token);
      },
      onError: (message) => {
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
    const currentChannels = channelsRef.current;
    if (busyRef.current || currentChannels.length === 0) return;

    const refreshable = currentChannels
      .map((ch) => ({ channel: ch, token: getChannelToken(ch.channelId) }))
      .filter((item) => Boolean(item.token));

    if (refreshable.length === 0) {
      setStatus({
        message: 'Session was restored from this tab. Sign in again to fetch fresh data.',
        isError: false,
        link: null
      });
      return;
    }

    abortInFlight();
    const gen = sessionGenRef.current;
    const controller = new AbortController();
    requestAbortRef.current = controller;
    busyRef.current = true;
    setBusyAction('refresh');
    setStatus({ message: 'Refreshing scheduled videos…', isError: false, link: null });

    let updatedCount = 0;
    let needsSignIn = false;
    let lastError = null;
    let latestChannels = currentChannels;

    for (const { channel, token } of refreshable) {
      if (gen !== sessionGenRef.current || controller.signal.aborted) break;
      try {
        const identity = await fetchChannelIdentity(token, { signal: controller.signal });
        const channelData = await fetchScheduledVideos(token, identity, channel.color, new Date(), {
          signal: controller.signal
        });
        if (gen !== sessionGenRef.current || controller.signal.aborted) break;

        latestChannels = upsertChannelList(latestChannels, channelData);
        channelsRef.current = latestChannels;
        saveChannels(latestChannels);
        setChannels(latestChannels);
        updatedCount += 1;
      } catch (err) {
        if (gen !== sessionGenRef.current || controller.signal.aborted) break;
        if (err instanceof ApiError && err.code === 'expired_token') {
          forgetChannelToken(channel.channelId);
          needsSignIn = true;
        }
        lastError = err;
        if (err instanceof ApiError && err.code === 'quota_exceeded') {
          break;
        }
      }
    }

    if (requestAbortRef.current === controller) requestAbortRef.current = null;
    if (gen !== sessionGenRef.current) return;

    busyRef.current = false;
    setBusyAction(null);

    if (lastError) {
      if (lastError instanceof ApiError && lastError.code === 'quota_exceeded') {
        showError(lastError, 'Daily limit reached.');
      } else if (needsSignIn) {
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
  }, [abortInFlight, showError]);

  const handleSignOut = useCallback(() => {
    if (busyRef.current && busyAction !== 'auth' && busyAction !== 'refresh') return;
    sessionGenRef.current += 1;
    clearPopupWatch();
    abortInFlight();
    busyRef.current = false;
    setBusyAction(null);
    revokeAllTokens();
    clearChannels();
    channelsRef.current = [];
    setChannels([]);
    setSampleMode(true);
    setStatus({
      message: 'Signed out. Showing sample data.',
      isError: false,
      link: null
    });
  }, [abortInFlight, busyAction, clearPopupWatch]);

  const hasChannels = channels.length > 0;
  const hasRefreshToken = useMemo(
    () => hasChannels && channels.some((ch) => Boolean(getChannelToken(ch.channelId))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hasChannels, channels, busyAction]
  );

  const visibleChannels = sampleMode ? sampleChannels : channels;
  const events = useMemo(() => visibleChannels.flatMap((ch) => ch.events), [visibleChannels]);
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
