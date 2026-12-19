import { type Weekday } from './weekday';

/** A date in the form `yyyy-MM-dd`, for example "2026-12-11". */
const DATE_TEXT_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Converts the date text of a URL to a meeting date. A meeting date has the meeting weekday and
 * is not after the latest meeting.
 *
 * @param dateText The date as `yyyy-MM-dd`, for example from the URL.
 * @param latestMeetingDate The date of the latest meeting. A later date is not a meeting date.
 * @param meetingWeekday The weekday of the meeting.
 * @returns Midnight local time of the meeting date, or `undefined` when the text is not a
 *   meeting date.
 */
export function toMeetingDate(
  dateText: string,
  latestMeetingDate: Date,
  meetingWeekday: Weekday,
): Date | undefined {
  const dateParts = DATE_TEXT_PATTERN.exec(dateText);

  if (dateParts === null) {
    return undefined;
  }

  const [, yearText, monthText, dayText] = dateParts;
  const year = Number(yearText);
  const monthIndex = Number(monthText) - 1;
  const day = Number(dayText);
  const meetingDate = new Date(year, monthIndex, day);
  // The Date constructor moves a day that does not exist, for example 30 February, to a later day.
  const isExistingDay =
    meetingDate.getFullYear() === year &&
    meetingDate.getMonth() === monthIndex &&
    meetingDate.getDate() === day;
  const isMeetingDay = meetingDate.getDay() === meetingWeekday && meetingDate <= latestMeetingDate;

  return isExistingDay && isMeetingDay ? meetingDate : undefined;
}
