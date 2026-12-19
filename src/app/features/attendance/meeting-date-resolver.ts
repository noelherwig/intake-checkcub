import { inject } from '@angular/core';
import { RedirectCommand, type ResolveFn, Router } from '@angular/router';
import { NOW } from '@core/clock/clock-tokens';
import { getLatestMeetingDate } from './get-latest-meeting-date';
import { MEETING_WEEKDAY } from './meeting-weekday';
import { toAttendancePath } from './to-attendance-path';
import { toMeetingDate } from './to-meeting-date';

/**
 * Converts the `meetingDate` parameter of the URL to a meeting date. The router binds the date to
 * the input `meetingDate` of the page. A date that is not a meeting date redirects to the latest
 * meeting, for example a different weekday or a date in the future.
 *
 * @param route The route with the `meetingDate` parameter as `yyyy-MM-dd`.
 * @returns The meeting date, or a redirect to the attendance of the latest meeting.
 */
export const meetingDateResolver: ResolveFn<Date> = (route) => {
  const latestMeetingDate = getLatestMeetingDate(inject(NOW)(), MEETING_WEEKDAY);
  const meetingDate = toMeetingDate(
    route.paramMap.get('meetingDate') ?? '',
    latestMeetingDate,
    MEETING_WEEKDAY,
  );

  if (meetingDate === undefined) {
    return new RedirectCommand(inject(Router).parseUrl(toAttendancePath(latestMeetingDate)));
  }

  return meetingDate;
};
