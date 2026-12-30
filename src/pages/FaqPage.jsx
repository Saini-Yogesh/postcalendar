import { PageLayout } from '../components/PageLayout.jsx';

export function FaqPage() {
  return (
    <PageLayout>
      <h1>Frequently asked questions</h1>
      <p className="policy-updated">
        Quick answers about setup, privacy, calendar views, and sign-in.
      </p>

      <section className="policy-section">
        <h2>Getting started</h2>

        <details className="faq-item">
          <summary>What does this app do?</summary>
          <p>
            It shows your upcoming scheduled YouTube videos in one calendar with{' '}
            <strong>Month</strong>, <strong>Week</strong>, and <strong>List</strong> views. Click
            any video card to open its edit page in YouTube Studio.
          </p>
        </details>

        <details className="faq-item">
          <summary>Is it free to use?</summary>
          <p>
            Yes. It is a free, open-source app that runs entirely in your browser with no backend
            server or paid plan.
          </p>
        </details>

        <details className="faq-item">
          <summary>Which Google account should I use?</summary>
          <p>
            Use the Google account that owns or manages your YouTube channel. If an account has no
            YouTube channel, the app will ask you to pick one that does.
          </p>
        </details>

        <details className="faq-item">
          <summary>How do I add more than one channel?</summary>
          <p>You can display multiple channels together, each with its own color.</p>
          <ol>
            <li>
              Click <strong>Sign in with Google</strong> and select your first channel.
            </li>
            <li>
              Click <strong>Add another channel</strong> in the top header.
            </li>
            <li>Choose the next Google account and allow read-only access.</li>
          </ol>
        </details>
      </section>

      <section className="policy-section">
        <h2>Privacy and security</h2>

        <details className="faq-item">
          <summary>What data is read and stored?</summary>
          <p>
            The app reads only your channel info and future scheduled videos using the{' '}
            <code>youtube.readonly</code> scope. Access tokens stay in memory only, calendar entries
            stay in this tab&rsquo;s <code>sessionStorage</code>, and your theme choice is saved in{' '}
            <code>localStorage</code>. See the <a href="/privacy">Privacy Policy</a> for full
            details.
          </p>
        </details>

        <details className="faq-item">
          <summary>Can this app change or delete my videos?</summary>
          <p>
            No. It has read-only access and never uploads, edits, schedules, or deletes anything on
            your channel.
          </p>
        </details>

        <details className="faq-item">
          <summary>How do I remove access?</summary>
          <p>
            Click <strong>Sign out</strong> in the header to revoke active tokens and clear this
            tab&rsquo;s saved calendar data. You can also remove access from your Google Account
            permissions page; see the <a href="/privacy">Privacy Policy</a> for the direct link.
          </p>
        </details>
      </section>

      <section className="policy-section">
        <h2>Calendar</h2>

        <details className="faq-item">
          <summary>Why is a video missing from the calendar?</summary>
          <p>
            The calendar displays only videos that have a future scheduled publish time. Common
            reasons a video does not appear:
          </p>
          <ul>
            <li>It is already published.</li>
            <li>It is a draft or unlisted video without a scheduled publish date.</li>
            <li>You are signed into a different Google account or channel.</li>
          </ul>
        </details>

        <details className="faq-item">
          <summary>Does it work on mobile?</summary>
          <p>
            Yes. On screens narrower than 768px, the calendar opens in <strong>List</strong> view
            with a compact toolbar and larger touch buttons. You can still switch to{' '}
            <strong>Month</strong> or <strong>3 Days</strong> at any time.
          </p>
        </details>
      </section>

      <section className="policy-section">
        <h2>Troubleshooting</h2>

        <details className="faq-item">
          <summary>Why do I see &ldquo;Google hasn&rsquo;t verified this app&rdquo;?</summary>
          <p>
            PostCalendar is waiting for Google OAuth verification. Until that review is complete,
            you can still sign in using the highlighted link on the warning screen.{' '}
            <a href="/help#unverified-app">See the step-by-step sign-in guide</a>.
          </p>
        </details>

        <details className="faq-item">
          <summary>What if I have a sign-in problem?</summary>
          <p>
            Check the <a href="/help">Sign-in help</a> page for plain-English explanations of popup,
            permission, testing-mode, and quota messages.
          </p>
        </details>

        <details className="faq-item">
          <summary>Why does Refresh ask me to sign in again?</summary>
          <p>
            Access tokens stay in memory only and are never saved across page reloads for security.
            After a reload, your events are restored from <code>sessionStorage</code>, so click{' '}
            <strong>Sign in with Google</strong> or <strong>Add another channel</strong> to fetch
            fresh data.
          </p>
        </details>
      </section>
    </PageLayout>
  );
}
