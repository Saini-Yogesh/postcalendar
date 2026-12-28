import styles from './StatusPill.module.css';

export function StatusPill({ status, sampleMode }) {
  const classes = [styles.status];
  if (status.isError) classes.push(styles.error);
  else if (sampleMode) classes.push(styles.sample);

  return (
    <span className={classes.join(' ')} role="status" aria-live="polite">
      {status.message}
      {status.link ? (
        <>
          {' '}
          <a href={status.link.href}>{status.link.text}</a>
        </>
      ) : null}
    </span>
  );
}
