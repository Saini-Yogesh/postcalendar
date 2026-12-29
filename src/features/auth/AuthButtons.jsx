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
  const isAuthLoading = busyAction === 'auth';
  const isRefreshLoading = busyAction === 'refresh';
  const refreshHint = hasRefreshToken ? 'Refresh scheduled videos' : 'Sign in again to refresh';

  return (
    <>
      <button
        className={`btn btn-gsi${isAuthLoading ? ' is-loading' : ''}`}
        type="button"
        disabled={isBusy}
        aria-busy={isAuthLoading}
        onClick={onSignIn}
      >
        {isAuthLoading ? <span className="btn-spinner" aria-hidden="true" /> : <GoogleIcon />}
        <span>{hasChannels ? 'Add another channel' : 'Sign in with Google'}</span>
      </button>

      {showAccountActions ? (
        <>
          <button
            className={`btn${isRefreshLoading ? ' is-loading' : ''}`}
            type="button"
            disabled={isBusy}
            aria-busy={isRefreshLoading}
            title={refreshHint}
            aria-label={refreshHint}
            onClick={onRefresh}
          >
            {isRefreshLoading ? <span className="btn-spinner" aria-hidden="true" /> : null}
            <span>Refresh</span>
          </button>
          <button className="btn" type="button" disabled={isBusy} onClick={onSignOut}>
            Sign out
          </button>
        </>
      ) : null}
    </>
  );
}
