import { formatDate } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { type Observable } from 'rxjs';
import { type Attendance } from './attendance';

/** Calls the attendance endpoints of the API. The service keeps no state. */
@Service()
export class AttendanceApi {
  private readonly http = inject(HttpClient);

  /**
   * Loads the saved attendance from `GET api/attendance/{date}`.
   *
   * @param meetingDate The date of the meeting. The time of day has no effect.
   * @returns The attendance of the meeting. The API sends an empty list when nothing is saved.
   */
  getAttendance(meetingDate: Date): Observable<Attendance> {
    return this.http.get<Attendance>(toAttendanceUrl(meetingDate));
  }

  /**
   * Saves the full attendance with `PUT api/attendance/{date}`. The request replaces the saved
   * attendance of the meeting, so the last request wins (ADR-0003).
   *
   * @param meetingDate The date of the meeting. The time of day has no effect.
   * @param attendance The full attendance of the meeting.
   * @returns An observable that completes when the API has saved the attendance.
   */
  saveAttendance(meetingDate: Date, attendance: Attendance): Observable<null> {
    return this.http.put<null>(toAttendanceUrl(meetingDate), attendance);
  }
}

function toAttendanceUrl(meetingDate: Date): string {
  return `api/attendance/${formatDate(meetingDate, 'yyyy-MM-dd', 'en-US')}`;
}
