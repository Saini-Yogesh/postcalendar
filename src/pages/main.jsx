import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '../App.jsx';
import { ErrorBoundary } from '../components/ErrorBoundary.jsx';
import '../styles/global.css';

const rootEl = document.getElementById('root');

createRoot(rootEl).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
