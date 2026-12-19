import { InjectionToken } from '@angular/core';

/**
 * Gives the current date and time. Each call reads the clock again, so a page that stays open
 * past midnight gets the correct day. Tests replace it with a fixed date.
 */
export const NOW = new InjectionToken<() => Date>('NOW', {
  providedIn: 'root',
  factory: () => () => new Date(),
});
