export function Footer({ showCalendarLink = false }) {
  return (
    <footer className="app-footer">
      {showCalendarLink ? <a href="/">Calendar</a> : null}
      <a href="/about">About</a>
      <a href="/faq">FAQ</a>
      <a href="/privacy">Privacy Policy</a>
      <a href="/help">Sign-in help</a>
      <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer">
        YouTube Terms of Service
      </a>
      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
        Google Privacy Policy
      </a>
    </footer>
  );
}
