export function Footer({ showCalendarLink = false }) {
  return (
    <footer className="app-footer">
      {showCalendarLink ? <a href="index.html">Calendar</a> : null}
      <a href="faq.html">FAQ</a>
      <a href="privacy.html">Privacy Policy</a>
      <a href="help.html">Sign-in help</a>
      <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer">
        YouTube Terms of Service
      </a>
      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
        Google Privacy Policy
      </a>
    </footer>
  );
}
