export const ROUTE_META = {
  '/': {
    title: 'PostCalendar: See Scheduled Videos in One View',
    description:
      'View upcoming scheduled YouTube videos across multiple channels in one calendar. Month, week, and list views. Read-only access in your browser.',
    canonical: 'https://www.postcalendar.online/',
    isHome: true
  },
  '/privacy': {
    title: 'Privacy Policy — PostCalendar',
    description:
      'Learn what data PostCalendar reads, what is stored in your browser, and how to revoke access.',
    canonical: 'https://www.postcalendar.online/privacy',
    isHome: false
  },
  '/help': {
    title: 'Sign-in Help — PostCalendar',
    description:
      'Simple guide to common Google sign-in and YouTube API errors in PostCalendar.',
    canonical: 'https://www.postcalendar.online/help',
    isHome: false
  },
  '/faq': {
    title: 'Frequently asked questions — PostCalendar',
    description:
      'Direct answers about PostCalendar: how it works, privacy, multiple channels, mobile support, and sign-in help.',
    canonical: 'https://www.postcalendar.online/faq',
    isHome: false
  }
};

export function normalizePath(pathname) {
  if (typeof pathname !== 'string' || !pathname) return '/';
  const cleaned = pathname.replace(/\/+$/, '').replace(/\.html$/, '');
  return ROUTE_META[cleaned] ? cleaned : '/';
}

export function getRouteMeta(pathname) {
  return ROUTE_META[normalizePath(pathname)] || ROUTE_META['/'];
}

export function shouldInterceptLinkClick(event, anchor, origin) {
  if (!event || !anchor || event.defaultPrevented) return false;
  if (event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;

  const target = anchor.getAttribute?.('target');
  if (target && target.toLowerCase() !== '_self') return false;
  if (anchor.hasAttribute?.('download')) return false;

  const rawHref = anchor.getAttribute?.('href');
  if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:')) return false;

  let url;
  try {
    url = new URL(anchor.href, origin);
  } catch {
    return false;
  }

  if (url.origin !== origin) return false;
  const normalized = url.pathname.replace(/\/+$/, '').replace(/\.html$/, '') || '/';
  return Boolean(ROUTE_META[normalized]);
}

export function applyDocumentMeta(pathname) {
  if (typeof document === 'undefined') return;
  const meta = getRouteMeta(pathname);
  document.title = meta.title;
  document.body.classList.toggle('app-body', meta.isHome);

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.setAttribute('href', meta.canonical);

  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', meta.description);

  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.setAttribute('content', meta.canonical);

  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', meta.title);

  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', meta.description);

  const twitterTitle = document.querySelector('meta[name="twitter:title"]');
  if (twitterTitle) twitterTitle.setAttribute('content', meta.title);

  const twitterDesc = document.querySelector('meta[name="twitter:description"]');
  if (twitterDesc) twitterDesc.setAttribute('content', meta.description);
}
