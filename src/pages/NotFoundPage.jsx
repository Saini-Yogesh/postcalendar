import { PageLayout } from '../components/PageLayout.jsx';

export function NotFoundPage() {
  return (
    <PageLayout>
      <h1>Page not found</h1>
      <p className="policy-updated">
        The page you requested does not exist. Return to the calendar to view your scheduled videos.
      </p>
      <p>
        <a className="btn" href="/">
          &larr; Go to calendar
        </a>
      </p>
    </PageLayout>
  );
}
