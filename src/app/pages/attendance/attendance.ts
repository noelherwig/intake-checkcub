import { Component } from '@angular/core';
import { AttendanceSheet } from '@features/attendance/attendance-sheet/attendance-sheet';

/**
 * The page to take the attendance. It shows the page heading and the attendance sheet of the
 * latest meeting.
 */
@Component({
  selector: 'app-attendance',
  imports: [AttendanceSheet],
  templateUrl: './attendance.html',
})
export class Attendance {}
