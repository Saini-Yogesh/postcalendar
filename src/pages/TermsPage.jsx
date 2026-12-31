import { PageLayout } from '../components/PageLayout.jsx';

export function TermsPage() {
  return (
    <PageLayout>
      <h1>Terms of Service</h1>
      <p className="policy-updated">Last updated: December 31, 2026</p>

      <section className="policy-section">
        <h2>What PostCalendar does</h2>
        <p>
          PostCalendar is a free, browser-based calendar that shows your upcoming scheduled YouTube
          videos across one or more channels in a single view. It runs entirely in your browser with
          no backend server.
        </p>
      </section>

      <section className="policy-section">
        <h2>Read-only access</h2>
        <p>
          When you sign in with Google, PostCalendar requests only the read-only permission{' '}
          <code>https://www.googleapis.com/auth/youtube.readonly</code>. It can only view your
          channel information and scheduled videos. It cannot upload, edit, schedule, delete, or
          comment on anything on your YouTube channel.
        </p>
        <p>
          Access tokens stay in memory only for the lifetime of the page and are cleared when you
          reload, close the tab, or sign out. See the <a href="/privacy">Privacy Policy</a> for full
          details on how data is handled.
        </p>
      </section>

      <section className="policy-section">
        <h2>YouTube Terms of Service</h2>
        <p>
          PostCalendar uses YouTube API Services. By using PostCalendar, you agree to be bound by
          the{' '}
          <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer">
            YouTube Terms of Service
          </a>
          . You are responsible for your own Google account, YouTube channels, and content.
        </p>
      </section>

      <section className="policy-section">
        <h2>Acceptable use</h2>
        <p>You agree to use PostCalendar only for lawful purposes and not to:</p>
        <ul>
          <li>Access accounts or channels you do not own or have permission to manage.</li>
          <li>Attempt to disrupt, overload, or bypass security or API limits.</li>
          <li>Use the service in any way that breaks Google or YouTube policies.</li>
        </ul>
      </section>

      <section className="policy-section">
        <h2>No warranty</h2>
        <p>
          PostCalendar is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without
          warranties of any kind. We do not promise that the service will always be available,
          error-free, or completely up to date. Results depend on Google and YouTube APIs, which
          have their own limits and outages.
        </p>
      </section>

      <section className="policy-section">
        <h2>Limits of liability</h2>
        <p>
          To the fullest extent allowed by law, PostCalendar and its creator are not liable for any
          indirect, incidental, or consequential damages, or for missed uploads, lost time, or
          inaccurate schedule information arising from your use of the service.
        </p>
      </section>

      <section className="policy-section">
        <h2>Changes to the service or these terms</h2>
        <p>
          PostCalendar may change, pause, or stop at any time without notice. We may also update
          these terms when the app changes. The latest version will always be posted on this page
          with an updated date.
        </p>
      </section>

      <section className="policy-section">
        <h2>Contact</h2>
        <p>
          Questions about these terms:{' '}
          <a href="mailto:workwithyogeshsaini@gmail.com">workwithyogeshsaini@gmail.com</a>
        </p>
        <p>
          PostCalendar is independent and is not affiliated with or endorsed by YouTube or Google.
        </p>
      </section>
    </PageLayout>
  );
}
