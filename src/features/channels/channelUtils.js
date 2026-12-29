import { CHANNEL_COLORS } from '../../constants/app.js';

export function getChannelColor(existingChannels, channelId) {
  const existing = existingChannels.find((ch) => ch.channelId === channelId);
  if (existing) return existing.color;
  return CHANNEL_COLORS[existingChannels.length % CHANNEL_COLORS.length];
}

export function countScheduledEvents(channels) {
  return channels.reduce((sum, ch) => sum + ch.events.length, 0);
}

export function upsertChannelList(channels, updated) {
  const index = channels.findIndex((ch) => ch.channelId === updated.channelId);
  if (index >= 0) {
    return channels.map((ch, idx) => (idx === index ? updated : ch));
  }
  return [...channels, updated];
}
