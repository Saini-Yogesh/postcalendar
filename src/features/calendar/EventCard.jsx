import { useState } from 'react';
import { formatRelativeCue } from '../../utils/dates.js';
import {
  isAllowedSampleThumbnail,
  isAllowedStudioUrl,
  isAllowedThumbnailUrl
} from '../../utils/validation.js';
import styles from './EventCard.module.css';

function Thumbnail({ url, alt, isSample }) {
  const [failed, setFailed] = useState(false);
  const allowed = isSample ? isAllowedSampleThumbnail(url) : isAllowedThumbnailUrl(url);

  return (
    <div className={styles.thumb}>
      {allowed && !failed ? (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : null}
    </div>
  );
}

export function EventCard({ eventInfo }) {
  const props = eventInfo.event.extendedProps || {};
  const isSample = props.isSample === true;
  const videoTitle = typeof props.videoTitle === 'string' ? props.videoTitle : eventInfo.event.title;
  const channelTitle = typeof props.channelTitle === 'string' ? props.channelTitle : '';
  const thumbnail = typeof props.thumbnail === 'string' ? props.thumbnail : '';
  const viewType = eventInfo.view.type;
  const isList = viewType === 'listMonth';
  const studioUrl = isList && !isSample && isAllowedStudioUrl(eventInfo.event.url) ? eventInfo.event.url : '';

  const viewClass = isList ? styles.list : viewType === 'dayGridMonth' ? styles.month : styles.week;
  const cue = isList ? formatRelativeCue(eventInfo.event.start) : '';

  const content = (
    <>
      <Thumbnail url={thumbnail} alt={videoTitle} isSample={isSample} />
      <div className={styles.meta}>
        {isList ? (
          <>
            <div className={styles.titleRow}>
              <div className={styles.title}>{videoTitle}</div>
              {cue ? <span className={styles.relBadge}>{cue}</span> : null}
            </div>
            <div className={styles.channel}>{channelTitle}</div>
          </>
        ) : (
          <>
            <span className={styles.time}>{eventInfo.timeText}</span>
            <span className={styles.title}>{videoTitle}</span>
          </>
        )}
      </div>
    </>
  );

  if (studioUrl) {
    return (
      <a
        className={`${styles.event} ${viewClass}`}
        href={studioUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        {content}
      </a>
    );
  }

  return <div className={`${styles.event} ${viewClass}`}>{content}</div>;
}
