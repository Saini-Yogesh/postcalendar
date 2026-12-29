import { useEffect, useRef } from 'react';
import { CloseIcon } from '../../components/Icons.jsx';
import { formatEventDateTime } from '../../utils/dates.js';
import { isAllowedStudioUrl } from '../../utils/validation.js';
import styles from './EventModal.module.css';

export function EventModal({ event, onClose, onSignIn }) {
  const closeBtnRef = useRef(null);
  const openerRef = useRef(null);

  useEffect(() => {
    if (!event) return undefined;
    openerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (openerRef.current && typeof openerRef.current.focus === 'function') {
        openerRef.current.focus();
      }
      openerRef.current = null;
    };
  }, [event, onClose]);

  if (!event) return null;

  const props = event.extendedProps || {};
  const isSample = props.isSample === true;
  const studioUrl = !isSample && isAllowedStudioUrl(event.url) ? event.url : '';
  const videoTitle = typeof props.videoTitle === 'string' ? props.videoTitle : event.title;
  const channelTitle = typeof props.channelTitle === 'string' ? props.channelTitle : '';
  const timeText = formatEventDateTime(event.start);
  const color = event.backgroundColor || event.borderColor;

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-label="Video details"
        style={color ? { '--ch-color': color } : undefined}
      >
        <div className={styles.head}>
          <span className={`${styles.badge}${isSample ? ` ${styles.sampleBadge}` : ''}`}>
            {isSample ? 'Sample data' : 'Scheduled'}
          </span>
          <button
            ref={closeBtnRef}
            className={`btn btn-icon ${styles.closeBtn}`}
            type="button"
            aria-label="Close"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.title}>{videoTitle}</div>
          <div className={styles.meta}>{[timeText, channelTitle].filter(Boolean).join(' · ')}</div>
          {isSample ? (
            <div className={styles.note}>
              Sign in with Google to view your real videos and open them in YouTube Studio.
            </div>
          ) : null}
        </div>

        {isSample || studioUrl ? (
          <div className={styles.actions}>
            {isSample ? (
              <button
                className={`btn ${styles.primaryAction}`}
                type="button"
                onClick={() => {
                  onClose();
                  onSignIn();
                }}
              >
                Sign in with Google
              </button>
            ) : (
              <a
                className={`btn ${styles.primaryAction}`}
                href={studioUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
              >
                Open in YouTube Studio
              </a>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
