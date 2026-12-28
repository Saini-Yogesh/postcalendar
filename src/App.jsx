import { EmptyState } from './components/EmptyState.jsx';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { CalendarView } from './features/calendar/CalendarView.jsx';
import { useSchedule } from './hooks/useSchedule.js';
import { useTheme } from './hooks/useTheme.js';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const schedule = useSchedule();

  return (
    <>
      <Header
        status={schedule.status}
        sampleMode={schedule.sampleMode}
        hasChannels={schedule.hasChannels}
        hasRefreshToken={schedule.hasRefreshToken}
        busyAction={schedule.busyAction}
        isBusy={schedule.isBusy}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSignIn={schedule.handleSignIn}
        onRefresh={schedule.handleRefresh}
        onSignOut={schedule.handleSignOut}
      />
      <main className="app-main">
        {schedule.showEmptyState ? <EmptyState /> : null}
        <CalendarView events={schedule.events} onSignIn={schedule.handleSignIn} />
      </main>
      <Footer />
    </>
  );
}
