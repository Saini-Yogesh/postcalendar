import styles from './EmptyState.module.css';

export function EmptyState() {
  return (
    <section className={styles.emptyState} aria-label="No scheduled videos">
      <p>No upcoming scheduled videos yet.</p>
      <a
        className="btn"
        href="https://studio.youtube.com"
        target="_blank"
        rel="noopener noreferrer"
      >
        Open YouTube Studio
      </a>
    </section>
  );
}
