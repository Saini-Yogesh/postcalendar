import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { FaqPage } from './pages/FaqPage.jsx';
import { HelpPage } from './pages/HelpPage.jsx';
import { PrivacyPage } from './pages/PrivacyPage.jsx';

export function renderPage(name) {
  const Page = name === 'privacy' ? PrivacyPage : name === 'help' ? HelpPage : FaqPage;
  return renderToString(
    <StrictMode>
      <ErrorBoundary>
        <Page />
      </ErrorBoundary>
    </StrictMode>
  );
}
