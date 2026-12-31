export function Footer({ showCalendarLink = false }) {
  return (
    <footer className="app-footer">
      {showCalendarLink ? <a href="/">Calendar</a> : null}
      <a href="/about">About</a>
      <a href="/faq">FAQ</a>
      <a href="/help">Sign-in help</a>
      <a href="/privacy">Privacy</a>
      <a href="/terms">Terms</a>
    </footer>
  );
}
