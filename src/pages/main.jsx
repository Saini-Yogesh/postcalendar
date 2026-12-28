import { StrictMode, Suspense, lazy } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { ErrorBoundary } from '../components/ErrorBoundary.jsx';
import '../styles/global.css';

const STATIC_PAGE_LOADERS = {
  '/privacy': () => import('./PrivacyPage.jsx').then(m => ({ default: m.PrivacyPage })),
  '/help': () => import('./HelpPage.jsx').then(m => ({ default: m.HelpPage })),
  '/faq': () => import('./FaqPage.jsx').then(m => ({ default: m.FaqPage }))
};

const rootEl = document.getElementById('root');
const normalizedPath = window.location.pathname.replace(/\/+$/, '').replace(/\.html$/, '') || '/';
const loadStaticPage = STATIC_PAGE_LOADERS[normalizedPath];

if (loadStaticPage) {
  document.body.classList.remove('app-body');
  const StaticPage = lazy(loadStaticPage);
  hydrateRoot(
    rootEl,
    <StrictMode>
      <ErrorBoundary>
        <Suspense fallback={null}>
          <StaticPage />
        </Suspense>
      </ErrorBoundary>
    </StrictMode>
  );
} else {
  const LazyApp = lazy(() => import('../App.jsx').then(m => ({ default: m.App })));
  createRoot(rootEl).render(
    <StrictMode>
      <ErrorBoundary>
        <Suspense fallback={null}>
          <LazyApp />
        </Suspense>
      </ErrorBoundary>
    </StrictMode>
  );
}
