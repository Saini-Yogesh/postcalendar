import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import listPlugin from '@fullcalendar/list';
import timeGridPlugin from '@fullcalendar/timegrid';
import { MOBILE_BREAKPOINT, TIME_FORMAT } from '../../constants/app.js';
import { getTargetScrollTime } from '../../utils/dates.js';
import { createChevronSvg } from '../../utils/icons.js';
import { isAllowedStudioUrl } from '../../utils/validation.js';
import { EventCard } from './EventCard.jsx';
import { Tooltip } from './Tooltip.jsx';

const EventModal = lazy(() =>
  import('./EventModal.jsx').then((module) => ({ default: module.EventModal }))
);

const PLUGINS = [dayGridPlugin, timeGridPlugin, listPlugin];
const VIEWS = {
  dayGridFiveWeek: {
    type: 'dayGrid',
    duration: { weeks: 5 },
    dateIncrement: { weeks: 5 },
    dateAlignment: 'week',
    buttonText: 'Month'
  },
  timeGridWeek: {
    type: 'timeGrid',
    duration: { days: 7 },
    dateIncrement: { days: 7 },
    buttonText: 'Week'
  },
  timeGridThreeDay: {
    type: 'timeGrid',
    duration: { days: 3 },
    dateIncrement: { days: 3 },
    buttonText: '3 Days'
  },
  listMonth: {
    type: 'list',
    duration: { months: 1 },
    dateIncrement: { months: 1 },
    buttonText: 'List'
  }
};
const BUTTON_TEXT = {
  prev: '',
  next: '',
  today: 'Today'
};
const BUTTON_HINTS = {
  prev: 'Previous',
  next: 'Next',
  today: 'Today'
};

function toolbarForViewport(mobile) {
  return {
    left: 'prev,next today',
    center: 'title',
    right: mobile
      ? 'dayGridFiveWeek,timeGridThreeDay,listMonth'
      : 'dayGridFiveWeek,timeGridWeek,listMonth'
  };
}

function isTouchLayout() {
  return (
    window.innerWidth < MOBILE_BREAKPOINT ||
    Boolean(window.matchMedia?.('(pointer: coarse)').matches)
  );
}

function applyToolbarIcons(container) {
  if (!container) return;
  const items = [
    ['.fc-prev-button', 'prev', 'Previous'],
    ['.fc-next-button', 'next', 'Next']
  ];
  for (const [selector, dir, label] of items) {
    const btn = container.querySelector(selector);
    if (btn) {
      btn.replaceChildren(createChevronSvg(dir));
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }
  }
}

export function CalendarView({ events, onSignIn, active = true }) {
  const containerRef = useRef(null);
  const calendarRef = useRef(null);
  const [tooltip, setTooltip] = useState({ target: null, text: '' });
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT : false
  );

  const hideTooltip = useCallback(() => setTooltip({ target: null, text: '' }), []);
  const closeModal = useCallback(() => setSelectedEvent(null), []);

  const scrollToRelevantTime = useCallback(() => {
    const api = calendarRef.current?.getApi();
    if (!api) return;
    const viewType = api.view.type;
    if (viewType !== 'timeGridWeek' && viewType !== 'timeGridThreeDay') return;
    api.scrollToTime(
      getTargetScrollTime(api.view.activeStart, api.view.activeEnd, api.getEvents())
    );
  }, []);

  useEffect(() => {
    const media = window.matchMedia?.(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    if (!media || typeof media.addEventListener !== 'function') return undefined;
    const onChange = (e) => {
      setIsMobile(e.matches);
      const api = calendarRef.current?.getApi();
      if (api) {
        if (e.matches && api.view.type === 'timeGridWeek') api.changeView('timeGridThreeDay');
        else if (!e.matches && api.view.type === 'timeGridThreeDay') api.changeView('timeGridWeek');
      }
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    applyToolbarIcons(containerRef.current);
  }, [isMobile]);

  useEffect(() => {
    if (!active) {
      hideTooltip();
      return;
    }
    const api = calendarRef.current?.getApi();
    if (!api) return;
    requestAnimationFrame(() => {
      api.updateSize();
      scrollToRelevantTime();
    });
  }, [active, hideTooltip, scrollToRelevantTime]);

  useEffect(() => {
    scrollToRelevantTime();
  }, [events, scrollToRelevantTime]);

  useEffect(() => {
    window.addEventListener('scroll', hideTooltip, { passive: true, capture: true });
    const onKeyDown = (e) => {
      if (e.key === 'Escape') hideTooltip();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('scroll', hideTooltip, { capture: true });
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [hideTooltip]);

  const handleEventDidMount = useCallback(
    (info) => {
      const color = info.event.backgroundColor || info.event.borderColor;
      if (color) info.el.style.setProperty('--ch-color', color);
      info.el.style.backgroundColor = '';
      info.el.style.borderColor = '';

      const props = info.event.extendedProps || {};
      const videoTitle = typeof props.videoTitle === 'string' ? props.videoTitle : info.event.title;
      const channelTitle = typeof props.channelTitle === 'string' ? props.channelTitle : '';
      const tooltipText = channelTitle ? `${videoTitle} — ${channelTitle}` : videoTitle;

      info.el.setAttribute('aria-label', tooltipText);
      if (props.isSample === true) {
        info.el.setAttribute('role', 'button');
        info.el.setAttribute('tabindex', '0');
        info.el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            hideTooltip();
            setSelectedEvent(info.event);
          }
        });
      }
      info.el.addEventListener('mouseenter', () =>
        setTooltip({ target: info.el, text: tooltipText })
      );
      info.el.addEventListener('mouseleave', hideTooltip);
      info.el.addEventListener('focus', () => setTooltip({ target: info.el, text: tooltipText }));
      info.el.addEventListener('blur', hideTooltip);

      if (info.view.type === 'listMonth') {
        if (props.isSample === true) {
          info.el.addEventListener('click', () => {
            hideTooltip();
            setSelectedEvent(info.event);
          });
        } else if (isAllowedStudioUrl(info.event.url)) {
          info.el.addEventListener('click', (e) => {
            if (e.target.closest('a')) return;
            hideTooltip();
            window.open(info.event.url, '_blank', 'noopener,noreferrer');
          });
        }
      }
    },
    [hideTooltip]
  );

  const handleEventClick = useCallback(
    (info) => {
      info.jsEvent.preventDefault();
      hideTooltip();
      if (info.event.extendedProps?.isSample === true) {
        setSelectedEvent(info.event);
        return;
      }
      if (info.view.type !== 'listMonth' && isTouchLayout()) {
        setSelectedEvent(info.event);
        return;
      }
      if (isAllowedStudioUrl(info.event.url)) {
        window.open(info.event.url, '_blank', 'noopener,noreferrer');
      }
    },
    [hideTooltip]
  );

  return (
    <div ref={containerRef} className="calendar-shell" aria-label="Scheduled videos calendar">
      <FullCalendar
        ref={calendarRef}
        plugins={PLUGINS}
        initialView={isMobile ? 'listMonth' : 'timeGridWeek'}
        views={VIEWS}
        buttonIcons={false}
        buttonText={BUTTON_TEXT}
        buttonHints={BUTTON_HINTS}
        headerToolbar={toolbarForViewport(isMobile)}
        allDaySlot={false}
        slotMinTime="00:00:00"
        slotMaxTime="24:00:00"
        defaultTimedEventDuration="00:30"
        nextDayThreshold="01:00:00"
        slotEventOverlap={false}
        slotLabelFormat={TIME_FORMAT}
        eventTimeFormat={TIME_FORMAT}
        nowIndicator
        height="100%"
        events={events}
        eventContent={(eventInfo) => <EventCard eventInfo={eventInfo} />}
        eventDidMount={handleEventDidMount}
        datesSet={() => {
          applyToolbarIcons(containerRef.current);
          hideTooltip();
          closeModal();
          scrollToRelevantTime();
        }}
        eventClick={handleEventClick}
      />
      <Tooltip target={tooltip.target} text={tooltip.text} />
      {selectedEvent ? (
        <Suspense fallback={null}>
          <EventModal event={selectedEvent} onClose={closeModal} onSignIn={onSignIn} />
        </Suspense>
      ) : null}
    </div>
  );
}
