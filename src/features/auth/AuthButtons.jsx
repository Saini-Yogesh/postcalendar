import { GoogleIcon } from '../../components/Icons.jsx';

export function AuthButtons({
  hasChannels,
  hasRefreshToken,
  sampleMode,
  busyAction,
  isBusy,
  onSignIn,
  onRefresh,
  onSignOut
}) {
  const showAccountActions = hasChannels && !sampleMode;
  const refreshHint = hasRefreshToken ? 'Refresh scheduled videos' : 'Sign in again to refresh';

  return (
    <>
      <button
        className={`btn btn-gsi${busyAction === 'auth' ? ' is-loading' : ''}`}
        type="button"
        disabled={isBusy}
        onClick={onSignIn}
      >
        <GoogleIcon />
        <span>{hasChannels ? 'Add another channel' : 'Sign in with Google'}</span>
      </button>

      {showAccountActions ? (
        <>
          <button
            className={`btn${busyAction === 'refresh' ? ' is-loading' : ''}`}
            type="button"
            disabled={isBusy}
            title={refreshHint}
            aria-label={refreshHint}
            onClick={onRefresh}
          >
            Refresh
          </button>
          <button className="btn" type="button" disabled={isBusy} onClick={onSignOut}>
            Sign out
          </button>
        </>
      ) : null}
    </>
  );
}
