import { describe, expect, it } from 'vitest';
import { HELP_URL_DAILY_LIMIT } from '../constants/app.js';
import { renderPage } from '../entry-prerender.jsx';

describe('prerendered pages', () => {
  it('renders privacy, help (#daily-limit), and FAQ HTML with clean URLs', () => {
    expect(HELP_URL_DAILY_LIMIT).toBe('/help#daily-limit');

    const about = renderPage('about');
    expect(about).toContain('<h1>About PostCalendar</h1>');
    expect(about).toContain('Why I built it');
    expect(about).toContain('Who built it');
    expect(about).toContain('Yogesh Saini');
    expect(about).toContain('rel="noopener noreferrer"');
    expect(about).not.toContain('PORTFOLIO_URL');
    expect(about).not.toContain('.html"');

    const privacy = renderPage('privacy');
    expect(privacy).toContain('<h1>Privacy Policy</h1>');
    expect(privacy).toContain('youtube.readonly');
    expect(privacy).toContain('Limited Use requirements');
    expect(privacy).toContain('<h2>Data protection</h2>');
    expect(privacy).toContain('<h2>Retention and deletion</h2>');
    expect(privacy).toContain('href="/"');
    expect(privacy).toContain('href="/faq"');
    expect(privacy).toContain('href="/privacy"');
    expect(privacy).toContain('href="/help"');
    expect(privacy).not.toContain('.html"');

    const help = renderPage('help');
    expect(help).toContain('<h1>Sign-in Help</h1>');
    expect(help).toContain('id="unverified-app"');
    expect(help).toContain('href="#unverified-app"');
    expect(help).toContain('unverified-app-guide.png');
    expect(help).toContain('id="daily-limit"');
    expect(help).toContain('href="#daily-limit"');
    expect(help).not.toContain('.html"');

    const faq = renderPage('faq');
    expect(faq).toContain('<h1>Frequently asked questions</h1>');
    expect(faq).toContain('Getting started');
    expect(faq).toContain('Privacy and security');
    expect(faq).toContain('Calendar');
    expect(faq).toContain('Troubleshooting');
    expect(faq).toContain('href="/privacy"');
    expect(faq).toContain('href="/help"');
    expect(faq).toContain('href="/help#unverified-app"');
    expect(faq).not.toContain('.html"');

    const notFound = renderPage('404');
    expect(notFound).toContain('<h1>Page not found</h1>');
    expect(notFound).toContain('href="/"');
    expect(notFound).not.toContain('.html"');
  });
});
