import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { FaqPage } from './pages/FaqPage.jsx';
import { HelpPage } from './pages/HelpPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { PrivacyPage } from './pages/PrivacyPage.jsx';
import { TermsPage } from './pages/TermsPage.jsx';

const PAGES = {
  about: AboutPage,
  privacy: PrivacyPage,
  terms: TermsPage,
  help: HelpPage,
  faq: FaqPage,
  404: NotFoundPage
};

export function renderPage(name) {
  const Page = PAGES[name] || FaqPage;
  return renderToString(
    <StrictMode>
      <ErrorBoundary>
        <Page />
      </ErrorBoundary>
    </StrictMode>
  );
}
