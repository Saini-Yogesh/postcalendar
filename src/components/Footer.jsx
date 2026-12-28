import { DISCLAIMER_TEXT } from '../constants/app.js';

export function Footer() {
  return (
    <footer className="app-footer">
      <a href="faq.html">FAQ</a>
      <a href="privacy.html">Privacy Policy</a>
      <a href="help.html">Sign-in help</a>
      <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer">
        YouTube Terms of Service
      </a>
      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
        Google Privacy Policy
      </a>
      <span className="footer-disclaimer">{DISCLAIMER_TEXT}</span>
    </footer>
  );
}
