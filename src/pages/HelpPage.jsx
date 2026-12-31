import { PageLayout } from '../components/PageLayout.jsx';

export function HelpPage() {
  return (
    <PageLayout>
      <h1>Sign-in Help</h1>
      <p className="policy-updated">
        Common Google sign-in and loading messages explained in plain English.
      </p>

      <section className="policy-section">
        <div className="table-wrap">
          <table className="help-table">
            <thead>
              <tr>
                <th scope="col">What you see</th>
                <th scope="col">Whose side</th>
                <th scope="col">What to do</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td data-label="What you see">
                  Access blocked or <code>access_denied</code>: app is in testing
                </td>
                <td data-label="Whose side">App owner</td>
                <td data-label="What to do">Ask the owner to add you as a test user</td>
              </tr>
              <tr>
                <td data-label="What you see">
                  &ldquo;Google hasn&rsquo;t verified this app&rdquo;
                </td>
                <td data-label="Whose side">App owner</td>
                <td data-label="What to do">
                  Verification is not complete. <a href="#unverified-app">See step-by-step guide</a>
                </td>
              </tr>
              <tr>
                <td data-label="What you see">You cancelled or did not allow access</td>
                <td data-label="Whose side">You</td>
                <td data-label="What to do">Sign in again and allow access</td>
              </tr>
              <tr>
                <td data-label="What you see">Popup blocked or closed</td>
                <td data-label="Whose side">You</td>
                <td data-label="What to do">Allow popups and try again</td>
              </tr>
              <tr>
                <td data-label="What you see">
                  <code>admin_policy_enforced</code>
                </td>
                <td data-label="Whose side">Your Workspace admin</td>
                <td data-label="What to do">Ask the admin or use a personal account</td>
              </tr>
              <tr>
                <td data-label="What you see">
                  <code>origin_mismatch</code>
                </td>
                <td data-label="Whose side">App owner</td>
                <td data-label="What to do">Report it to the owner</td>
              </tr>
              <tr>
                <td data-label="What you see">
                  <code>invalid_client</code>
                </td>
                <td data-label="Whose side">App owner</td>
                <td data-label="What to do">Report it to the owner</td>
              </tr>
              <tr>
                <td data-label="What you see">No YouTube channel found</td>
                <td data-label="Whose side">You</td>
                <td data-label="What to do">Choose the account that has your channel</td>
              </tr>
              <tr>
                <td data-label="What you see">
                  <code>quotaExceeded</code>
                </td>
                <td data-label="Whose side">App owner (daily limit)</td>
                <td data-label="What to do">
                  <a href="#daily-limit">See daily limit details</a>
                </td>
              </tr>
              <tr>
                <td data-label="What you see">Network or Google error</td>
                <td data-label="Whose side">Either</td>
                <td data-label="What to do">Check your connection and retry later</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="policy-section">
        <details id="unverified-app" className="faq-item">
          <summary>How to sign in past &ldquo;Google hasn&rsquo;t verified this app&rdquo;</summary>
          <p>
            PostCalendar is verified with Google, so you should not normally see this warning. If
            you still see it after choosing your Google account, follow these steps:
          </p>
          <ol>
            <li>Choose the Google account associated with your YouTube channel.</li>
            <li>
              When <strong>&ldquo;Google hasn&rsquo;t verified this app&rdquo;</strong> appears, do
              not click <strong>Back to safety</strong> if you want to continue. If you don&rsquo;t
              see the red box yet, click <strong>Advanced</strong> first. Then click the underlined{' '}
              <strong>Go to PostCalendar (unsafe)</strong> link inside the red box (highlighted in
              yellow below).
            </li>
            <li>
              On the next screen, review the single read-only permission (
              <code>youtube.readonly</code>) and click <strong>Continue</strong>.
            </li>
          </ol>
          <figure className="help-figure">
            <img
              src="/unverified-app-guide.png"
              width="741"
              height="552"
              alt="Google unverified app warning dialog with a yellow highlight box around the Go to PostCalendar (unsafe) link"
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              Click the highlighted <strong>Go to PostCalendar (unsafe)</strong> link to continue to
              the read-only permission screen.
            </figcaption>
          </figure>
          <p>
            PostCalendar only requests read-only access to view your scheduled videos and runs
            entirely in your browser. See the <a href="/privacy">Privacy Policy</a> for full
            details.
          </p>
        </details>
      </section>

      <section id="daily-limit" className="policy-section">
        <h2>Daily limit reached</h2>
        <p>
          PostCalendar uses the YouTube Data API, which has a daily limit shared by all users of
          this app. When that limit is used up, loading new channels and <strong>Refresh</strong>{' '}
          will not work until it resets.
        </p>
        <ul>
          <li>Any calendar already on your screen stays visible in that tab.</li>
          <li>You are not charged, and your own YouTube uploads are not affected.</li>
          <li>The limit resets at midnight Pacific Time. Please try again after that.</li>
        </ul>
      </section>
    </PageLayout>
  );
}
