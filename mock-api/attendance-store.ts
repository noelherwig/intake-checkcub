import type { Attendance } from '../src/app/features/attendance/attendance';

/** The prefix of the local storage key. Each meeting date has its own key. */
const STORAGE_KEY_PREFIX = 'checkcub.attendance.';

/**
 * Reads the saved attendance of a meeting date. The MSW handlers run in the page, so the mock API
 * keeps the attendance in local storage. The attendance then stays after a reload.
 *
 * @param meetingDate The meeting date as `yyyy-MM-dd`.
 * @returns The saved attendance, or an empty list when nothing is saved.
 */
export function readAttendance(meetingDate: string): Attendance {
  const storedAttendance = localStorage.getItem(STORAGE_KEY_PREFIX + meetingDate);

  if (storedAttendance === null) {
    return { presentMemberIds: [] };
  }

  return JSON.parse(storedAttendance) as Attendance;
}

/**
 * Replaces the saved attendance of a meeting date.
 *
 * @param meetingDate The meeting date as `yyyy-MM-dd`.
 * @param attendance The full attendance of the meeting.
 */
export function writeAttendance(meetingDate: string, attendance: Attendance): void {
  localStorage.setItem(STORAGE_KEY_PREFIX + meetingDate, JSON.stringify(attendance));
}
