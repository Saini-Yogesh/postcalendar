import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from '../App.jsx';
import { ErrorBoundary } from '../components/ErrorBoundary.jsx';
import { FaqPage } from './FaqPage.jsx';
import { HelpPage } from './HelpPage.jsx';
import { PrivacyPage } from './PrivacyPage.jsx';
import '../styles/global.css';

const STATIC_PAGES = {
  '/privacy.html': PrivacyPage,
  '/help.html': HelpPage,
  '/faq.html': FaqPage
};

const rootEl = document.getElementById('root');
const StaticPage = STATIC_PAGES[window.location.pathname];

if (StaticPage) {
  document.body.classList.remove('app-body');
  hydrateRoot(
    rootEl,
    <StrictMode>
      <ErrorBoundary>
        <StaticPage />
      </ErrorBoundary>
    </StrictMode>
  );
} else {
  createRoot(rootEl).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
}
