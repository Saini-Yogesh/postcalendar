import { ROUTE_META } from '../constants/routes.js';

export { ROUTE_META };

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
