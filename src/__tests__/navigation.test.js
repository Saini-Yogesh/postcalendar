import { describe, expect, it } from 'vitest';
import { getRouteMeta, normalizePath, shouldInterceptLinkClick } from '../utils/navigation.js';

function makeAnchor(href, attrs = {}) {
  return {
    href: new URL(href, 'https://www.postcalendar.online').href,
    getAttribute: (name) => {
      if (name === 'href') return href;
      return attrs[name] ?? null;
    },
    hasAttribute: (name) => name in attrs
  };
}

function makeEvent(overrides = {}) {
  return {
    defaultPrevented: false,
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    ...overrides
  };
}

describe('navigation utils', () => {
  it('normalizes known clean URLs, trailing slashes, and .html paths', () => {
    expect(normalizePath('/')).toBe('/');
    expect(normalizePath('/about')).toBe('/about');
    expect(normalizePath('/about/')).toBe('/about');
    expect(normalizePath('/about.html')).toBe('/about');
    expect(normalizePath('/privacy')).toBe('/privacy');
    expect(normalizePath('/privacy/')).toBe('/privacy');
    expect(normalizePath('/privacy.html')).toBe('/privacy');
    expect(normalizePath('/terms')).toBe('/terms');
    expect(normalizePath('/terms/')).toBe('/terms');
    expect(normalizePath('/terms.html')).toBe('/terms');
    expect(normalizePath('/help')).toBe('/help');
    expect(normalizePath('/help.html')).toBe('/help');
    expect(normalizePath('/faq')).toBe('/faq');
    expect(normalizePath('/unknown')).toBe('/');
  });

  it('returns route metadata matching canonical URLs and body class flag', () => {
    expect(getRouteMeta('/').isHome).toBe(true);
    expect(getRouteMeta('/').canonical).toBe('https://www.postcalendar.online/');
    expect(getRouteMeta('/about').isHome).toBe(false);
    expect(getRouteMeta('/about').canonical).toBe('https://www.postcalendar.online/about');
    expect(getRouteMeta('/privacy').isHome).toBe(false);
    expect(getRouteMeta('/privacy').canonical).toBe('https://www.postcalendar.online/privacy');
    expect(getRouteMeta('/terms').isHome).toBe(false);
    expect(getRouteMeta('/terms').canonical).toBe('https://www.postcalendar.online/terms');
    expect(getRouteMeta('/help').canonical).toBe('https://www.postcalendar.online/help');
    expect(getRouteMeta('/faq').canonical).toBe('https://www.postcalendar.online/faq');
  });

  it('intercepts only plain left clicks on same-origin app routes', () => {
    const origin = 'https://www.postcalendar.online';

    expect(shouldInterceptLinkClick(makeEvent(), makeAnchor('/privacy'), origin)).toBe(true);
    expect(shouldInterceptLinkClick(makeEvent(), makeAnchor('/help#daily-limit'), origin)).toBe(
      true
    );
    expect(shouldInterceptLinkClick(makeEvent(), makeAnchor('/'), origin)).toBe(true);

    expect(
      shouldInterceptLinkClick(makeEvent({ metaKey: true }), makeAnchor('/privacy'), origin)
    ).toBe(false);
    expect(
      shouldInterceptLinkClick(makeEvent({ ctrlKey: true }), makeAnchor('/privacy'), origin)
    ).toBe(false);
    expect(
      shouldInterceptLinkClick(makeEvent({ shiftKey: true }), makeAnchor('/privacy'), origin)
    ).toBe(false);
    expect(
      shouldInterceptLinkClick(makeEvent({ altKey: true }), makeAnchor('/privacy'), origin)
    ).toBe(false);
    expect(shouldInterceptLinkClick(makeEvent({ button: 1 }), makeAnchor('/privacy'), origin)).toBe(
      false
    );
    expect(
      shouldInterceptLinkClick(makeEvent(), makeAnchor('/privacy', { target: '_blank' }), origin)
    ).toBe(false);
    expect(
      shouldInterceptLinkClick(makeEvent(), makeAnchor('/privacy', { download: '' }), origin)
    ).toBe(false);
    expect(
      shouldInterceptLinkClick(makeEvent(), makeAnchor('https://www.youtube.com/t/terms'), origin)
    ).toBe(false);
    expect(shouldInterceptLinkClick(makeEvent(), makeAnchor('#daily-limit'), origin)).toBe(false);
    expect(
      shouldInterceptLinkClick(makeEvent(), makeAnchor('mailto:test@example.com'), origin)
    ).toBe(false);
  });
});
