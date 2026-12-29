import { PageLayout } from '../components/PageLayout.jsx';

export function AboutPage() {
  return (
    <PageLayout>
      <h1>About PostCalendar</h1>

      <section className="policy-section">
        <h2>Why I built it</h2>
        <p>
          I wanted to see scheduled videos the way I see meetings in a calendar: what goes live,
          when, and on which channel. I&apos;m not a YouTuber, but I wanted to make upload planning
          easier for people who are.
        </p>
      </section>

      <section className="policy-section">
        <h2>What it does</h2>
        <ul>
          <li>Shows scheduled videos from multiple channels in one calendar</li>
          <li>Month, week and list views</li>
          <li>Opens a video in YouTube Studio with one click</li>
          <li>Read-only access, with no backend server</li>
        </ul>
      </section>

      <section className="policy-section">
        <h2>Who built it</h2>
        <p>Built by Yogesh Saini, a developer who enjoys making simple, useful tools.</p>
      </section>

      <section className="policy-section">
        <h2>Links</h2>
        <ul>
          <li>
            Live app:{' '}
            <a href="https://www.postcalendar.online" target="_blank" rel="noopener noreferrer">
              https://www.postcalendar.online
            </a>
          </li>
          <li>
            Source code:{' '}
            <a
              href="https://github.com/Saini-Yogesh/postcalendar"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://github.com/Saini-Yogesh/postcalendar
            </a>
          </li>
          <li>
            GitHub:{' '}
            <a href="https://github.com/Saini-Yogesh" target="_blank" rel="noopener noreferrer">
              https://github.com/Saini-Yogesh
            </a>
          </li>
          <li>
            LinkedIn:{' '}
            <a
              href="https://www.linkedin.com/in/saini-yogesh/"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://www.linkedin.com/in/saini-yogesh/
            </a>
          </li>
          <li>
            Portfolio:{' '}
            <a
              href="https://saini-yogesh.github.io/Portfolio/"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://saini-yogesh.github.io/Portfolio/
            </a>
          </li>
        </ul>
      </section>

      <section className="policy-section">
        <h2>Feedback</h2>
        <p>
          Report bugs or share ideas on{' '}
          <a
            href="https://github.com/Saini-Yogesh/postcalendar/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub Issues
          </a>
          .
        </p>
        <p>
          PostCalendar is independent and is not affiliated with or endorsed by YouTube or Google.
        </p>
      </section>
    </PageLayout>
  );
}
