import { APP_NAME } from '../constants/app.js';
import { useSharedTheme } from '../features/theme/ThemeContext.js';
import { ThemeToggle } from '../features/theme/ThemeToggle.jsx';
import { Footer } from './Footer.jsx';

export function PageLayout({ children }) {
  const { theme, toggleTheme } = useSharedTheme();

  return (
    <>
      <header className="app-header">
        <div className="brand">
          <img className="brand-icon" src="/favicon-48.png" alt="" width="24" height="24" />
          <span className="brand-title">{APP_NAME}</span>
        </div>
        <div className="header-actions">
          <a className="btn" href="/">
            &larr; Back to calendar
          </a>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>
      <main className="policy-page">{children}</main>
      <Footer showCalendarLink />
    </>
  );
}
