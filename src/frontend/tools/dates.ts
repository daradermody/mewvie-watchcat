import type { Temporal } from 'temporal-polyfill';

export function formatFullDate(zdt: Temporal.ZonedDateTime) {
  const day = zdt.day;
  const ordinal =
    day % 10 === 1 && day !== 11 ? 'st' :
      day % 10 === 2 && day !== 12 ? 'nd' :
        day % 10 === 3 && day !== 13 ? 'rd' : 'th';
  const weekday = zdt.toLocaleString('en-US', { weekday: 'long' });
  const month = zdt.toLocaleString('en-US', { month: 'long' });
  return `${weekday}, ${day}${ordinal} ${month}`;
}