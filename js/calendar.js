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

function isTouchLayout() {
  return (
    window.innerWidth < MOBILE_BREAKPOINT ||
    Boolean(window.matchMedia?.('(pointer: coarse)').matches)
  );
}

function hideEventSheet() {
  if (sheetEl) {
    sheetEl.hidden = true;
    sheetEl.replaceChildren();
  }
}

function showEventSheet(event) {
  const studioUrl = isAllowedStudioUrl(event.url) ? event.url : '';
  const props = event.extendedProps || {};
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

  if (!sheetEl) {
    sheetEl = createEl('div', 'yt-sheet');
    sheetEl.setAttribute('role', 'dialog');
    sheetEl.setAttribute('aria-label', 'Video details');
    sheetEl.hidden = true;
    document.body.appendChild(sheetEl);
  }

  const color = event.backgroundColor || event.borderColor;
  if (color) sheetEl.style.setProperty('--ch-color', color);

  const info = createEl('div', 'yt-sheet-info');
  info.append(
    createEl('div', 'yt-sheet-title', videoTitle),
    createEl('div', 'yt-sheet-meta', [timeText, channelTitle].filter(Boolean).join(' · '))
  );

  const actions = createEl('div', 'yt-sheet-actions');
  if (studioUrl) {
    const openLink = createEl('a', 'btn btn-sheet-open', 'Open in YouTube Studio');
    openLink.href = studioUrl;
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.addEventListener('click', hideEventSheet);
    actions.appendChild(openLink);
  }

  const closeBtn = createEl('button', 'btn', 'Close');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', hideEventSheet);
  actions.appendChild(closeBtn);

  sheetEl.replaceChildren(info, actions);
  sheetEl.hidden = false;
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

function createThumbnail(url, alt) {
  const box = createEl('div', 'yt-thumb');
  if (isAllowedThumbnailUrl(url)) {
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

function renderEventContent(arg) {
  const props = arg.event.extendedProps || {};
  const videoTitle = typeof props.videoTitle === 'string' ? props.videoTitle : arg.event.title;
  const channelTitle = typeof props.channelTitle === 'string' ? props.channelTitle : '';
  const thumbnail = typeof props.thumbnail === 'string' ? props.thumbnail : '';

  const isList = arg.view.type === 'listMonth';
  const studioUrl = isList && isAllowedStudioUrl(arg.event.url) ? arg.event.url : '';
  const wrap = createEl(studioUrl ? 'a' : 'div');
  if (studioUrl) {
    wrap.href = studioUrl;
    wrap.target = '_blank';
    wrap.rel = 'noopener noreferrer';
  }
  const meta = createEl('div', 'yt-meta');

  if (isList) {
    wrap.className = 'yt-ev yt-ev-list';
    meta.append(
      createEl('div', 'yt-title', videoTitle),
      createEl('div', 'yt-channel', channelTitle)
    );
  } else {
    wrap.className = arg.view.type === 'dayGridMonth' ? 'yt-ev yt-ev-month' : 'yt-ev yt-ev-week';
    meta.append(
      createEl('span', 'yt-time', arg.timeText),
      createEl('span', 'yt-title', videoTitle)
    );
  }

  wrap.append(createThumbnail(thumbnail, videoTitle), meta);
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

  // In list view, allow tapping anywhere on the row (time, dot, padding) to open Studio.
  if (info.view.type === 'listMonth' && isAllowedStudioUrl(info.event.url)) {
    info.el.addEventListener('click', e => {
      if (e.target.closest('a')) return;
      hideTooltip();
      window.open(info.event.url, '_blank', 'noopener,noreferrer');
    });
  }
}

export function createCalendar(container) {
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
