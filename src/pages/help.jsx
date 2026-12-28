import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { ErrorBoundary } from '../components/ErrorBoundary.jsx';
import { HelpPage } from './HelpPage.jsx';
import '../styles/global.css';

hydrateRoot(
  document.getElementById('root'),
  <StrictMode>
    <ErrorBoundary>
      <HelpPage />
    </ErrorBoundary>
  </StrictMode>
);
