import { DEFAULT_SCROLL_TIME } from '../constants/app.js';

export function isFutureIsoDate(value, now = new Date()) {
  if (typeof value !== 'string' || !value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date > now;
}

export function formatRelativeCue(start, now = new Date()) {
  if (!(start instanceof Date) || Number.isNaN(start.getTime())) return '';
  const diffMs = start.getTime() - now.getTime();
  if (diffMs <= 0) return '';

  const diffMins = Math.ceil(diffMs / 60_000);
  if (diffMins < 60) return `In ${diffMins}m`;

  const sameDay = start.toDateString() === now.toDateString();
  const diffHours = Math.round(diffMs / 3_600_000);
  if (sameDay) return `Today · ${diffHours}h`;

  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (start.toDateString() === tomorrow.toDateString()) return 'Tomorrow';

  return '';
}

export function formatEventDateTime(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

export function getTargetScrollTime(activeStart, activeEnd, events, now = new Date()) {
  if (now >= activeStart && now < activeEnd) {
    const padded = Math.max(0, now.getHours() * 60 + now.getMinutes() - 60);
    return minutesToTimeString(padded);
  }

  let earliestMinutes = null;
  for (const ev of events) {
    if (!ev.start || ev.start < activeStart || ev.start >= activeEnd) continue;
    const mins = ev.start.getHours() * 60 + ev.start.getMinutes();
    if (earliestMinutes === null || mins < earliestMinutes) {
      earliestMinutes = mins;
    }
  }

  if (earliestMinutes === null) return DEFAULT_SCROLL_TIME;
  return minutesToTimeString(Math.max(0, earliestMinutes - 15));
}

function minutesToTimeString(totalMinutes) {
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mm = String(totalMinutes % 60).padStart(2, '0');
  return `${hh}:${mm}:00`;
}
