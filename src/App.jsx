import { useCallback, useEffect, useState } from 'react';
import { EmptyState } from './components/EmptyState.jsx';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { CalendarView } from './features/calendar/CalendarView.jsx';
import { ThemeContext } from './features/theme/ThemeContext.js';
import { useSchedule } from './hooks/useSchedule.js';
import { useTheme } from './hooks/useTheme.js';
import { AboutPage } from './pages/AboutPage.jsx';
import { FaqPage } from './pages/FaqPage.jsx';
import { HelpPage } from './pages/HelpPage.jsx';
import { PrivacyPage } from './pages/PrivacyPage.jsx';
import { TermsPage } from './pages/TermsPage.jsx';
import { applyDocumentMeta, normalizePath, shouldInterceptLinkClick } from './utils/navigation.js';

function scrollForLocation(hash) {
  if (hash) {
    const id = hash.slice(1);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView();
      return;
    }
  }
  window.scrollTo(0, 0);
}

export function App() {
  const themeState = useTheme();
  const { theme, toggleTheme } = themeState;
  const schedule = useSchedule();
  const [route, setRoute] = useState(() => normalizePath(window.location.pathname));

  const navigate = useCallback((href, { replace = false } = {}) => {
    const url = new URL(href, window.location.origin);
    const nextRoute = normalizePath(url.pathname);
    const nextUrl = `${nextRoute}${url.search}${url.hash}`;
    const currentUrl = `${normalizePath(window.location.pathname)}${window.location.search}${window.location.hash}`;

    if (nextUrl !== currentUrl) {
      window.history[replace ? 'replaceState' : 'pushState'](null, '', nextUrl);
    }

    setRoute(nextRoute);
    applyDocumentMeta(nextRoute);
    requestAnimationFrame(() => scrollForLocation(url.hash));
  }, []);

  useEffect(() => {
    applyDocumentMeta(route);
  }, [route]);

  useEffect(() => {
    const onPopState = () => {
      const nextRoute = normalizePath(window.location.pathname);
      setRoute(nextRoute);
      applyDocumentMeta(nextRoute);
      requestAnimationFrame(() => scrollForLocation(window.location.hash));
    };

    const onClick = (event) => {
      const anchor = event.target instanceof Element ? event.target.closest('a') : null;
      if (!shouldInterceptLinkClick(event, anchor, window.location.origin)) return;
      event.preventDefault();
      navigate(anchor.getAttribute('href'));
    };

    window.addEventListener('popstate', onPopState);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('click', onClick);
    };
  }, [navigate]);

  const isHome = route === '/';

  return (
    <ThemeContext.Provider value={themeState}>
      <div className="home-view" hidden={!isHome}>
        <Header
          status={schedule.status}
          sampleMode={schedule.sampleMode}
          hasChannels={schedule.hasChannels}
          hasRefreshToken={schedule.hasRefreshToken}
          busyAction={schedule.busyAction}
          isBusy={schedule.isBusy}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSignIn={schedule.handleSignIn}
          onRefresh={schedule.handleRefresh}
          onSignOut={schedule.handleSignOut}
        />
        <main className="app-main">
          {schedule.sampleMode ? (
            <p className="home-intro">
              PostCalendar shows upcoming <b>scheduled YouTube videos</b> from your channels in one
              calendar. Access is read-only — it cannot upload, edit, or delete videos.{' '}
              <a href="/privacy">Privacy Policy</a>
              {/* <a href="/help#unverified-app">Seeing a Google warning? How to sign in</a> */}
            </p>
          ) : null}
          {schedule.showEmptyState ? <EmptyState /> : null}
          <CalendarView events={schedule.events} onSignIn={schedule.handleSignIn} active={isHome} />
        </main>
        <Footer />
      </div>
      {route === '/about' ? <AboutPage /> : null}
      {route === '/privacy' ? <PrivacyPage /> : null}
      {route === '/terms' ? <TermsPage /> : null}
      {route === '/help' ? <HelpPage /> : null}
      {route === '/faq' ? <FaqPage /> : null}
    </ThemeContext.Provider>
  );
}
