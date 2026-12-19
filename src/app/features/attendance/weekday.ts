/** The days of the week, numbered as `Date.getDay()` numbers them. */
export const WEEKDAY = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
} as const;

/** A day of the week, as a number of `WEEKDAY`. */
export type Weekday = (typeof WEEKDAY)[keyof typeof WEEKDAY];
