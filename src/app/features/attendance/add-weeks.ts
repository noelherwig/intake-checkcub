const DAYS_PER_WEEK = 7;

/**
 * Adds a number of weeks to a date. The calculation uses calendar days, so a change to or from
 * daylight saving time does not change the time of day.
 *
 * @param date The start date. The function does not change it.
 * @param weekCount The number of weeks to add. A negative number goes back in time.
 * @returns Midnight local time of the new date.
 */
export function addWeeks(date: Date, weekCount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + weekCount * DAYS_PER_WEEK);
}
