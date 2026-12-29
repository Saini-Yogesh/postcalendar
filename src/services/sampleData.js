import { SAMPLE_DAYS } from '../constants/app.js';
import { isValidHexColor } from '../utils/validation.js';

const SAMPLE_CHANNELS = [
  {
    channelId: 'sample-channel-a',
    channelTitle: 'Studio North (Sample)',
    titles: [
      'Morning Desk Setup Tips',
      'Camera Focus Basics',
      'Quick Lighting Check',
      'Audio Mic Comparison',
      'Simple Editing Workflow',
      'Color Grading First Steps',
      'Backdrop Ideas on a Budget',
      'Thumbnail Layout Breakdown',
      'Weekly Creator Q&A',
      'Shot List Planning Guide'
    ]
  },
  {
    channelId: 'sample-channel-b',
    channelTitle: 'Pixel Craft (Sample)',
    titles: [
      'Keyboard Shortcuts Recap',
      'Weekend Sketch Challenge',
      'Grid Layout Walkthrough',
      'Clean Typography Habits',
      'Color Palette Study',
      'Speed Build Highlights',
      'Design Critique Session',
      'Quick Pasta Idea',
      'City Walk Photo Log',
      'Focus Music Mix'
    ]
  }
];

// One varied slot per 6-hour block (00-06, 06-12, 12-18, 18-24).
const DAILY_SLOTS = [
  [
    [2, 30],
    [8, 0],
    [14, 30],
    [20, 0]
  ],
  [
    [1, 0],
    [9, 30],
    [15, 0],
    [21, 30]
  ],
  [
    [4, 0],
    [7, 30],
    [13, 30],
    [19, 0]
  ],
  [
    [3, 30],
    [10, 30],
    [16, 0],
    [22, 30]
  ],
  [
    [5, 0],
    [8, 30],
    [12, 30],
    [18, 30]
  ],
  [
    [0, 30],
    [11, 0],
    [17, 0],
    [23, 0]
  ],
  [
    [2, 0],
    [7, 0],
    [15, 30],
    [19, 30]
  ]
];

function createPlaceholderThumb(color) {
  const safeColor = isValidHexColor(color) ? color : '#6d6fe8';
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90">` +
    `<rect width="160" height="90" rx="8" fill="${safeColor}"/>` +
    `<rect width="160" height="90" rx="8" fill="#000000" fill-opacity="0.18"/>` +
    `<circle cx="80" cy="45" r="18" fill="#ffffff" fill-opacity="0.92"/>` +
    `<polygon points="75,36 75,54 91,45" fill="${safeColor}"/>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function createSampleChannels(colors, days = SAMPLE_DAYS, now = new Date()) {
  const palette = Array.isArray(colors) && colors.length >= 2 ? colors : ['#6d6fe8', '#1b9e77'];
  const thumbs = SAMPLE_CHANNELS.map((_, idx) =>
    createPlaceholderThumb(palette[idx % palette.length])
  );

  const channels = SAMPLE_CHANNELS.map((ch, idx) => ({
    channelId: ch.channelId,
    channelTitle: ch.channelTitle,
    color: palette[idx % palette.length],
    events: []
  }));

  const base = new Date(now);
  base.setHours(0, 0, 0, 0);

  let seq = 0;
  for (let dayOffset = 0; dayOffset < days; dayOffset++) {
    const slots = DAILY_SLOTS[(dayOffset + 1) % DAILY_SLOTS.length];
    for (let s = 0; s < slots.length; s++) {
      const [hour, minute] = slots[s];
      const when = new Date(base);
      when.setDate(base.getDate() + dayOffset);
      when.setHours(hour, minute, 0, 0);

      if (when <= now) continue;

      const channelIndex = (dayOffset + s) % SAMPLE_CHANNELS.length;
      const meta = SAMPLE_CHANNELS[channelIndex];
      const color = channels[channelIndex].color;
      const videoTitle = meta.titles[seq % meta.titles.length];

      channels[channelIndex].events.push({
        title: `${videoTitle} (${meta.channelTitle})`,
        start: when.toISOString(),
        color,
        extendedProps: {
          isSample: true,
          thumbnail: thumbs[channelIndex],
          videoTitle,
          channelTitle: meta.channelTitle
        }
      });
      seq += 1;
    }
  }

  return channels;
}
