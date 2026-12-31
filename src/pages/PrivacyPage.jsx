import { PageLayout } from '../components/PageLayout.jsx';

export function PrivacyPage() {
  return (
    <PageLayout>
      <h1>Privacy Policy</h1>
      <p className="policy-updated">Last updated: December 30, 2026</p>

      <section className="policy-section">
        <h2>What this app reads</h2>
        <p>
          When you sign in with Google, PostCalendar requests only the read-only scope{' '}
          <code>https://www.googleapis.com/auth/youtube.readonly</code>. Using the YouTube Data API
          v3 directly from your browser, it reads:
        </p>
        <ul>
          <li>Your YouTube channel ID, channel title, and uploads playlist ID.</li>
          <li>Video IDs from your uploads playlist.</li>
          <li>
            For videos with a future scheduled publish time: video title, thumbnail URL, and
            scheduled publish date/time.
          </li>
        </ul>
        <p>The app never edits, uploads, deletes, or comments on your videos or channel.</p>
      </section>

      <section className="policy-section">
        <h2>What is stored in your browser</h2>
        <ul>
          <li>
            <strong>No backend server:</strong> All API requests go directly from your browser to
            Google. Nothing is sent to or stored by PostCalendar.
          </li>
          <li>
            <strong>OAuth access tokens:</strong> Kept in memory only for the lifetime of the page
            and never written to <code>sessionStorage</code>, <code>localStorage</code>, or cookies.
            Reloading or closing the tab clears them automatically.
          </li>
          <li>
            <strong>Calendar data:</strong> Fetched scheduled video details (channel ID, channel
            title, color, video title, scheduled time, thumbnail URL, and YouTube Studio edit link)
            are saved in your browser&apos;s <code>sessionStorage</code> so reloading this tab keeps
            your calendar visible. Closing the tab clears <code>sessionStorage</code> automatically.
          </li>
          <li>
            <strong>Theme preference:</strong> Your light or dark theme choice is saved in your
            browser&apos;s <code>localStorage</code>. It contains no personal or account data.
          </li>
          <li>
            <strong>No analytics or tracking:</strong> PostCalendar uses no analytics scripts or
            third-party trackers.
          </li>
        </ul>
      </section>

      <section className="policy-section">
        <h2>How to remove access</h2>
        <ul>
          <li>
            Click <strong>Sign out</strong> in the app to revoke all active OAuth tokens and clear{' '}
            <code>sessionStorage</code>.
          </li>
          <li>
            You can also revoke access at any time from your{' '}
            <a
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Account permissions
            </a>{' '}
            page.
          </li>
        </ul>
      </section>

      <section className="policy-section">
        <h2>How your data is used and shared</h2>
        <p>
          PostCalendar uses your YouTube data only to show your scheduled videos to you. We do not
          sell, share or transfer it, use it for advertising, or use it to train AI or machine
          learning models. No person at PostCalendar can see it, because it stays in your browser.
        </p>
        <p>
          PostCalendar&apos;s use and transfer of information received from Google APIs adheres to
          the{' '}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </p>
      </section>

      <section className="policy-section">
        <h2>Data protection</h2>
        <p>
          Connections to PostCalendar and Google use HTTPS/TLS. Access tokens are kept in memory
          only. A Content Security Policy limits which scripts and services the page can use.
        </p>
      </section>

      <section className="policy-section">
        <h2>Retention and deletion</h2>
        <p>
          We keep no Google user data on any server. Scheduled video details stay in this browser
          tab&apos;s <code>sessionStorage</code> until you sign out or close the tab. Click{' '}
          <strong>Sign out</strong> or close the tab to delete them. You can remove access from your{' '}
          <a
            href="https://myaccount.google.com/connections"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Account connections
          </a>{' '}
          page.
        </p>
      </section>

      <section className="policy-section">
        <h2>Hosting logs</h2>
        <p>
          Our hosting provider may keep standard request logs, such as IP address and browser type.
          These do not include your YouTube data.
        </p>
      </section>

      <section className="policy-section">
        <h2>Contact</h2>
        <p>
          Questions or requests:{' '}
          <a href="mailto:workwithyogeshsaini@gmail.com">workwithyogeshsaini@gmail.com</a>
        </p>
        <p>
          PostCalendar is independent and is not affiliated with or endorsed by YouTube or Google.
        </p>
      </section>

      <section className="policy-section">
        <h2>Third-party policies</h2>
        <p>
          PostCalendar uses YouTube API Services. By using PostCalendar, you agree to be bound by
          the{' '}
          <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer">
            YouTube Terms of Service
          </a>{' '}
          and our <a href="/terms">Terms of Service</a>. Learn how Google handles your data in the{' '}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            Google Privacy Policy
          </a>
          .
        </p>
      </section>
    </PageLayout>
  );
}
