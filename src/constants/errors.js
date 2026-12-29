export const ERROR_MESSAGES = {
  offline: 'You appear to be offline. Check your connection and try again.',
  network: 'Could not reach the API. Check your connection and try again.',
  expiredToken: 'Your Google session expired. Sign in again to refresh.',
  quotaExceeded: 'Daily limit reached. Please try again later.',
  forbidden: 'Access to channel data was denied. Sign in again and grant read-only permission.',
  noChannel: 'No YouTube channel was found on this Google account.',
  noUploadsPlaylist: 'Could not find the uploads playlist for this channel.',
  gisLoading: 'Google sign-in is still loading. Please wait a moment and try again.',
  popupClosed: 'Sign-in popup was closed before finishing.',
  popupBlocked:
    'Sign-in popup was blocked by your browser. Allow popups for this site and try again.',
  accessDenied:
    'Access was denied. Sign in again and grant read-only permission to view your schedule.',
  missingToken: 'Google did not return an access token. Please try again.',
  missingClientId: 'App is not configured with a Google Client ID yet.'
};
