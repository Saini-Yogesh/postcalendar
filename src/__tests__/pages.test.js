import { describe, expect, it } from 'vitest';
import { renderPage } from '../entry-prerender.jsx';

describe('prerendered pages', () => {
  it('renders privacy, help (#daily-limit), and FAQ HTML with shared PageLayout', () => {
    const privacy = renderPage('privacy');
    expect(privacy).toContain('<h1>Privacy Policy</h1>');
    expect(privacy).toContain('youtube.readonly');
    expect(privacy).toContain('Back to calendar');

    const help = renderPage('help');
    expect(help).toContain('<h1>Sign-in Help</h1>');
    expect(help).toContain('id="daily-limit"');
    expect(help).toContain('href="#daily-limit"');

    const faq = renderPage('faq');
    expect(faq).toContain('<h1>Frequently asked questions</h1>');
    expect(faq).toContain('Getting started');
    expect(faq).toContain('Privacy and security');
    expect(faq).toContain('Calendar');
    expect(faq).toContain('Troubleshooting');
  });
});
