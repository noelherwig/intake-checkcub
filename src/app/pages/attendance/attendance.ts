import { Component, input } from '@angular/core';
import { AttendanceSheet } from '@features/attendance/attendance-sheet/attendance-sheet';

/**
 * The page to take the attendance. It shows the page heading and the attendance sheet of the
 * meeting in the URL.
 */
@Component({
  selector: 'app-attendance',
  imports: [AttendanceSheet],
  templateUrl: './attendance.html',
})
export class Attendance {
  /** The date of the meeting. `meetingDateResolver` gives it from the URL. */
  readonly meetingDate = input.required<Date>();
}
