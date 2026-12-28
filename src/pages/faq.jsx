import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { ErrorBoundary } from '../components/ErrorBoundary.jsx';
import { FaqPage } from './FaqPage.jsx';
import '../styles/global.css';

hydrateRoot(
  document.getElementById('root'),
  <StrictMode>
    <ErrorBoundary>
      <FaqPage />
    </ErrorBoundary>
  </StrictMode>
);
