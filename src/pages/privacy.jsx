import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { ErrorBoundary } from '../components/ErrorBoundary.jsx';
import { PrivacyPage } from './PrivacyPage.jsx';
import '../styles/global.css';

hydrateRoot(
  document.getElementById('root'),
  <StrictMode>
    <ErrorBoundary>
      <PrivacyPage />
    </ErrorBoundary>
  </StrictMode>
);
