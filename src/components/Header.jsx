import { APP_NAME } from '../constants/app.js';
import { AuthButtons } from '../features/auth/AuthButtons.jsx';
import { ThemeToggle } from '../features/theme/ThemeToggle.jsx';
import { StatusPill } from './StatusPill.jsx';

export function Header({
  status,
  sampleMode,
  hasChannels,
  hasRefreshToken,
  busyAction,
  isBusy,
  theme,
  onToggleTheme,
  onSignIn,
  onRefresh,
  onSignOut
}) {
  return (
    <header className="app-header">
      <div className="brand">
        <img className="brand-icon" src="/favicon-48.png" alt="" width="24" height="24" />
        <h1>{APP_NAME}</h1>
      </div>
      <StatusPill status={status} sampleMode={sampleMode} />
      <div className="header-actions">
        <AuthButtons
          hasChannels={hasChannels}
          hasRefreshToken={hasRefreshToken}
          sampleMode={sampleMode}
          busyAction={busyAction}
          isBusy={isBusy}
          onSignIn={onSignIn}
          onRefresh={onRefresh}
          onSignOut={onSignOut}
        />
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  );
}
