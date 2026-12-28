import { createEl } from './dom.js';
import { isAllowedStudioUrl, isAllowedThumbnailUrl } from './storage.js';

const MOBILE_BREAKPOINT = 768;
const DEFAULT_SCROLL_TIME = '08:00:00';
const TIME_FORMAT = {
  hour: 'numeric',
  minute: '2-digit',
  omitZeroMinute: false,
  meridiem: 'short',
  hour12: true
};

let tooltipEl = null;
let sheetEl = null;
let sheetBackdropEl = null;
let lastFocusedEl = null;
let sampleSignInHandler = null;

function isTouchLayout() {
  return (
    window.innerWidth < MOBILE_BREAKPOINT ||
    Boolean(window.matchMedia?.('(pointer: coarse)').matches)
  );
}

function hideEventSheet() {
  if (sheetBackdropEl) sheetBackdropEl.hidden = true;
  if (sheetEl) {
    sheetEl.hidden = true;
    sheetEl.replaceChildren();
  }
  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
    lastFocusedEl.focus();
  }
  lastFocusedEl = null;
}

function isAllowedSampleThumbnail(url) {
  return typeof url === 'string' && url.startsWith('data:image/svg+xml;charset=utf-8,');
}

function createCloseIcon() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  for (const d of ['M18 6 6 18', 'm6 6 12 12']) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
  }
  return svg;
}

function ensureEventModal() {
  if (sheetBackdropEl && sheetEl) return;
  sheetBackdropEl = createEl('div', 'yt-modal-backdrop');
  sheetBackdropEl.hidden = true;
  sheetBackdropEl.addEventListener('click', e => {
    if (e.target === sheetBackdropEl) hideEventSheet();
  });

  sheetEl = createEl('div', 'yt-modal');
  sheetEl.setAttribute('role', 'dialog');
  sheetEl.setAttribute('aria-modal', 'true');
  sheetEl.setAttribute('aria-label', 'Video details');
  sheetEl.hidden = true;

  sheetBackdropEl.appendChild(sheetEl);
  document.body.appendChild(sheetBackdropEl);
}

function showEventSheet(event) {
  const props = event.extendedProps || {};
  const isSample = props.isSample === true;
  const studioUrl = !isSample && isAllowedStudioUrl(event.url) ? event.url : '';
  const videoTitle = typeof props.videoTitle === 'string' ? props.videoTitle : event.title;
  const channelTitle = typeof props.channelTitle === 'string' ? props.channelTitle : '';
  const timeText = event.start
    ? event.start.toLocaleString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      })
    : '';

  ensureEventModal();
  if (!lastFocusedEl && document.activeElement instanceof HTMLElement) {
    lastFocusedEl = document.activeElement;
  }

  const color = event.backgroundColor || event.borderColor;
  if (color) sheetEl.style.setProperty('--ch-color', color);

  const head = createEl('div', 'yt-modal-head');
  const badge = createEl('span', isSample ? 'yt-modal-badge is-sample' : 'yt-modal-badge', isSample ? 'Sample data' : 'Scheduled');
  const closeIconBtn = createEl('button', 'btn btn-icon yt-modal-close');
  closeIconBtn.type = 'button';
  closeIconBtn.setAttribute('aria-label', 'Close');
  closeIconBtn.appendChild(createCloseIcon());
  closeIconBtn.addEventListener('click', hideEventSheet);
  head.append(badge, closeIconBtn);

  const info = createEl('div', 'yt-modal-body');
  info.append(
    createEl('div', 'yt-modal-title', videoTitle),
    createEl('div', 'yt-modal-meta', [timeText, channelTitle].filter(Boolean).join(' · '))
  );
  if (isSample) {
    info.appendChild(
      createEl('div', 'yt-modal-note', 'Sign in with Google to view your real videos and open them in YouTube Studio.')
    );
  }

  const actions = createEl('div', 'yt-modal-actions');
  if (isSample && typeof sampleSignInHandler === 'function') {
    const signInBtn = createEl('button', 'btn btn-sheet-open', 'Sign in with Google');
    signInBtn.type = 'button';
    signInBtn.addEventListener('click', () => {
      hideEventSheet();
      sampleSignInHandler();
    });
    actions.appendChild(signInBtn);
  } else if (studioUrl) {
    const openLink = createEl('a', 'btn btn-sheet-open', 'Open in YouTube Studio');
    openLink.href = studioUrl;
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.addEventListener('click', hideEventSheet);
    actions.appendChild(openLink);
  }

  sheetEl.replaceChildren(head, info, ...(actions.childNodes.length ? [actions] : []));
  sheetBackdropEl.hidden = false;
  sheetEl.hidden = false;
  closeIconBtn.focus();
}

function ensureTooltip() {
  if (tooltipEl) return tooltipEl;
  tooltipEl = createEl('div', 'yt-tooltip');
  tooltipEl.setAttribute('role', 'tooltip');
  tooltipEl.hidden = true;
  document.body.appendChild(tooltipEl);
  return tooltipEl;
}

function showTooltip(target, text) {
  if (!text) return;
  const el = ensureTooltip();
  el.textContent = text;
  el.hidden = false;

  const rect = target.getBoundingClientRect();
  const tipRect = el.getBoundingClientRect();
  const margin = 8;

  const left = Math.max(
    margin,
    Math.min(rect.left + rect.width / 2 - tipRect.width / 2, window.innerWidth - tipRect.width - margin)
  );
  const above = rect.top - tipRect.height - margin;
  const top = above < margin ? rect.bottom + margin : above;

  el.style.left = `${Math.round(left)}px`;
  el.style.top = `${Math.round(top)}px`;
}

function hideTooltip() {
  if (tooltipEl) tooltipEl.hidden = true;
}

function createThumbnail(url, alt, isSample = false) {
  const box = createEl('div', 'yt-thumb');
  const allowed = isSample ? isAllowedSampleThumbnail(url) : isAllowedThumbnailUrl(url);
  if (allowed) {
    const img = createEl('img');
    img.src = url;
    img.alt = alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', () => img.remove());
    box.appendChild(img);
  }
  return box;
}

function formatRelativeCue(start) {
  if (!start) return '';
  const now = new Date();
  const diffMs = start.getTime() - now.getTime();
  if (diffMs <= 0) return '';

  const sameDay = start.toDateString() === now.toDateString();
  const diffMins = Math.ceil(diffMs / 60_000);
  if (diffMins < 60) return `In ${diffMins}m`;

  const diffHours = Math.round(diffMs / 3_600_000);
  if (sameDay) return `Today · ${diffHours}h`;

  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (start.toDateString() === tomorrow.toDateString()) return 'Tomorrow';

  return '';
}

function renderEventContent(arg) {
  const props = arg.event.extendedProps || {};
  const isSample = props.isSample === true;
  const videoTitle = typeof props.videoTitle === 'string' ? props.videoTitle : arg.event.title;
  const channelTitle = typeof props.channelTitle === 'string' ? props.channelTitle : '';
  const thumbnail = typeof props.thumbnail === 'string' ? props.thumbnail : '';

  const isList = arg.view.type === 'listMonth';
  const studioUrl = isList && !isSample && isAllowedStudioUrl(arg.event.url) ? arg.event.url : '';
  const wrap = createEl(studioUrl ? 'a' : 'div');
  if (studioUrl) {
    wrap.href = studioUrl;
    wrap.target = '_blank';
    wrap.rel = 'noopener noreferrer';
  }
  const meta = createEl('div', 'yt-meta');

  if (isList) {
    wrap.className = 'yt-ev yt-ev-list';
    const titleRow = createEl('div', 'yt-title-row');
    titleRow.appendChild(createEl('div', 'yt-title', videoTitle));
    const cue = formatRelativeCue(arg.event.start);
    if (cue) titleRow.appendChild(createEl('span', 'yt-rel-badge', cue));
    meta.append(
      titleRow,
      createEl('div', 'yt-channel', channelTitle)
    );
  } else {
    wrap.className = arg.view.type === 'dayGridMonth' ? 'yt-ev yt-ev-month' : 'yt-ev yt-ev-week';
    meta.append(
      createEl('span', 'yt-time', arg.timeText),
      createEl('span', 'yt-title', videoTitle)
    );
  }

  wrap.append(createThumbnail(thumbnail, videoTitle, isSample), meta);
  return { domNodes: [wrap] };
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function createChevronIcon(direction) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', direction === 'prev' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6');
  svg.appendChild(path);
  return svg;
}

function applyToolbarAccessibility(container) {
  const buttons = [
    ['.fc-prev-button', 'prev', 'Previous'],
    ['.fc-next-button', 'next', 'Next']
  ];
  for (const [selector, direction, label] of buttons) {
    const btn = container.querySelector(selector);
    if (btn) {
      btn.replaceChildren(createChevronIcon(direction));
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }
  }
}

function scrollToEarliestInWeek(calendar) {
  if (!calendar) return;
  const viewType = calendar.view.type;
  if (viewType !== 'timeGridWeek' && viewType !== 'timeGridThreeDay') return;

  const { activeStart, activeEnd } = calendar.view;
  const now = new Date();

  // When today is shown, scroll near the current time so the red now-indicator is visible.
  if (now >= activeStart && now < activeEnd) {
    const paddedNow = Math.max(0, now.getHours() * 60 + now.getMinutes() - 60);
    const hh = String(Math.floor(paddedNow / 60)).padStart(2, '0');
    const mm = String(paddedNow % 60).padStart(2, '0');
    calendar.scrollToTime(`${hh}:${mm}:00`);
    return;
  }

  let earliestMinutes = null;

  for (const ev of calendar.getEvents()) {
    if (!ev.start || ev.start < activeStart || ev.start >= activeEnd) continue;
    const mins = ev.start.getHours() * 60 + ev.start.getMinutes();
    if (earliestMinutes === null || mins < earliestMinutes) {
      earliestMinutes = mins;
    }
  }

  if (earliestMinutes === null) {
    calendar.scrollToTime(DEFAULT_SCROLL_TIME);
    return;
  }

  const padded = Math.max(0, earliestMinutes - 15);
  const hh = String(Math.floor(padded / 60)).padStart(2, '0');
  const mm = String(padded % 60).padStart(2, '0');
  calendar.scrollToTime(`${hh}:${mm}:00`);
}

function bindEventPresentation(info) {
  const color = info.event.backgroundColor || info.event.borderColor;
  if (color) info.el.style.setProperty('--ch-color', color);
  // Clear FullCalendar's inline dark background/border so theme-aware CSS rules apply cleanly.
  info.el.style.backgroundColor = '';
  info.el.style.borderColor = '';

  const props = info.event.extendedProps || {};
  const videoTitle = typeof props.videoTitle === 'string' ? props.videoTitle : info.event.title;
  const channelTitle = typeof props.channelTitle === 'string' ? props.channelTitle : '';
  const tooltipText = channelTitle ? `${videoTitle} — ${channelTitle}` : videoTitle;

  info.el.setAttribute('aria-label', tooltipText);
  info.el.addEventListener('mouseenter', () => showTooltip(info.el, tooltipText));
  info.el.addEventListener('mouseleave', hideTooltip);
  info.el.addEventListener('focus', () => showTooltip(info.el, tooltipText));
  info.el.addEventListener('blur', hideTooltip);

  // In list view, allow tapping anywhere on the row (time, dot, padding).
  // Sample videos open the sample notice sheet instead of YouTube Studio.
  if (info.view.type === 'listMonth') {
    if (props.isSample === true) {
      info.el.addEventListener('click', () => {
        hideTooltip();
        showEventSheet(info.event);
      });
    } else if (isAllowedStudioUrl(info.event.url)) {
      info.el.addEventListener('click', e => {
        if (e.target.closest('a')) return;
        hideTooltip();
        window.open(info.event.url, '_blank', 'noopener,noreferrer');
      });
    }
  }
}

export function createCalendar(container, options = {}) {
  sampleSignInHandler = typeof options.onSampleSignIn === 'function' ? options.onSampleSignIn : null;
  if (!window.FullCalendar?.Calendar) {
    throw new Error('Calendar library failed to load. Check your connection and reload the page.');
  }

  const mobileQuery = window.matchMedia ? window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`) : null;
  const isMobile = () => (mobileQuery ? mobileQuery.matches : window.innerWidth < MOBILE_BREAKPOINT);
  const toolbarForViewport = mobile => ({
    left: 'prev,next today',
    center: 'title',
    right: mobile ? 'dayGridMonth,timeGridThreeDay,listMonth' : 'dayGridMonth,timeGridWeek,listMonth'
  });

  const calendar = new window.FullCalendar.Calendar(container, {
    initialView: isMobile() ? 'listMonth' : 'timeGridWeek',
    views: {
      // Rolling 7-day planner starting today (no blank past days in the first columns).
      timeGridWeek: {
        type: 'timeGrid',
        duration: { days: 7 },
        buttonText: 'Week'
      },
      timeGridThreeDay: {
        type: 'timeGrid',
        duration: { days: 3 },
        buttonText: '3 Days'
      }
    },
    buttonIcons: false,
    buttonText: {
      prev: '',
      next: '',
      today: 'Today',
      month: 'Month',
      week: 'Week',
      list: 'List'
    },
    buttonHints: {
      prev: 'Previous',
      next: 'Next',
      today: 'Today'
    },
    headerToolbar: toolbarForViewport(isMobile()),
    allDaySlot: false,
    slotMinTime: '00:00:00',
    slotMaxTime: '24:00:00',
    defaultTimedEventDuration: '00:30',
    slotEventOverlap: false,
    slotLabelFormat: TIME_FORMAT,
    eventTimeFormat: TIME_FORMAT,
    nowIndicator: true,
    height: '100%',
    eventContent: renderEventContent,
    eventDidMount: bindEventPresentation,
    datesSet: () => {
      applyToolbarAccessibility(container);
      hideTooltip();
      hideEventSheet();
      scrollToEarliestInWeek(calendar);
    },
    eventClick: info => {
      info.jsEvent.preventDefault();
      hideTooltip();
      if (info.event.extendedProps?.isSample === true) {
        showEventSheet(info.event);
        return;
      }
      if (info.view.type !== 'listMonth' && isTouchLayout()) {
        showEventSheet(info.event);
        return;
      }
      if (isAllowedStudioUrl(info.event.url)) {
        window.open(info.event.url, '_blank', 'noopener,noreferrer');
      }
    }
  });

  if (mobileQuery && typeof mobileQuery.addEventListener === 'function') {
    mobileQuery.addEventListener('change', e => {
      calendar.setOption('headerToolbar', toolbarForViewport(e.matches));
      if (e.matches && calendar.view.type === 'timeGridWeek') {
        calendar.changeView('timeGridThreeDay');
      } else if (!e.matches && calendar.view.type === 'timeGridThreeDay') {
        calendar.changeView('timeGridWeek');
      }
      applyToolbarAccessibility(container);
    });
  }

  window.addEventListener('scroll', hideTooltip, { passive: true, capture: true });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      hideTooltip();
      hideEventSheet();
    }
  });

  calendar.render();
  applyToolbarAccessibility(container);
  scrollToEarliestInWeek(calendar);
  return calendar;
}

export function renderChannels(calendar, channels) {
  hideTooltip();
  for (const source of calendar.getEventSources()) {
    source.remove();
  }
  for (const channel of channels) {
    calendar.addEventSource(channel.events);
  }
  scrollToEarliestInWeek(calendar);
}
