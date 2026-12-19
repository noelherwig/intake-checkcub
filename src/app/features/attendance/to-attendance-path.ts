import { formatDate } from '@angular/common';

/**
 * Converts a meeting date to the app path of its attendance. The path matches the route
 * `attendance/:meetingDate` in `app.routes.ts`.
 *
 * @param meetingDate The date of the meeting. The time of day has no effect.
 * @returns The absolute app path, for example "/attendance/2026-12-11".
 */
export function toAttendancePath(meetingDate: Date): string {
  return `/attendance/${formatDate(meetingDate, 'yyyy-MM-dd', 'en-US')}`;
}
