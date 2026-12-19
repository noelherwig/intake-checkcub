import { type Weekday } from './weekday';

const DAYS_PER_WEEK = 7;

/**
 * Gets the date of the latest meeting. On the meeting day itself, the latest meeting is today.
 *
 * @param today The current date and time.
 * @param meetingWeekday The weekday of the meeting.
 * @returns Midnight local time of the latest day with the meeting weekday.
 */
export function getLatestMeetingDate(today: Date, meetingWeekday: Weekday): Date {
  const daysSinceMeeting = (today.getDay() - meetingWeekday + DAYS_PER_WEEK) % DAYS_PER_WEEK;
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysSinceMeeting);
}
