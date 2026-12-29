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
                  Verification is not complete. Continue only if you trust the app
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
