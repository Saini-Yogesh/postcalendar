import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { FaqPage } from './pages/FaqPage.jsx';
import { HelpPage } from './pages/HelpPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { PrivacyPage } from './pages/PrivacyPage.jsx';

const PAGES = {
  privacy: PrivacyPage,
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
