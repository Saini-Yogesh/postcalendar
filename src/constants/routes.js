export const ROUTE_META = {
  '/': {
    title: 'PostCalendar: See Scheduled Videos in One View',
    description:
      'View upcoming scheduled YouTube videos across multiple channels in one calendar. Month, week, and list views. Read-only access in your browser.',
    canonical: 'https://www.postcalendar.online/',
    isHome: true
  },
  '/about': {
    title: 'About PostCalendar',
    description:
      'Learn why PostCalendar was built, what it does, who built it, and how to send feedback.',
    canonical: 'https://www.postcalendar.online/about',
    isHome: false
  },
  '/privacy': {
    title: 'Privacy Policy — PostCalendar',
    description:
      'Learn what data PostCalendar reads, what is stored in your browser, and how to revoke access.',
    canonical: 'https://www.postcalendar.online/privacy',
    isHome: false
  },
  '/terms': {
    title: 'Terms of Service — PostCalendar',
    description:
      'Terms for using PostCalendar, including read-only access, YouTube Terms of Service, acceptable use, and limits of liability.',
    canonical: 'https://www.postcalendar.online/terms',
    isHome: false
  },
  '/help': {
    title: 'Sign-in Help — PostCalendar',
    description: 'Simple guide to common Google sign-in and YouTube API errors in PostCalendar.',
    canonical: 'https://www.postcalendar.online/help',
    isHome: false
  },
  '/faq': {
    title: 'Frequently asked questions — PostCalendar',
    description:
      'Direct answers about PostCalendar: how it works, privacy, multiple channels, mobile support, and sign-in help.',
    canonical: 'https://www.postcalendar.online/faq',
    isHome: false
  }
};

export const PRERENDER_ROUTES = [
  { name: 'about', ...ROUTE_META['/about'] },
  { name: 'privacy', ...ROUTE_META['/privacy'] },
  { name: 'terms', ...ROUTE_META['/terms'] },
  { name: 'help', ...ROUTE_META['/help'] },
  { name: 'faq', ...ROUTE_META['/faq'] }
];
