import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { addWeeks } from '../../add-weeks';
import { toAttendancePath } from '../../to-attendance-path';

/**
 * The links to the previous and the next meeting. The meetings are in the URL, so the browser
 * history, a bookmark and a shared link also work. The app has no meetings in the future, so the
 * next link is disabled on the latest meeting.
 */
@Component({
  selector: 'app-meeting-navigation',
  imports: [RouterLink, NgIcon, HlmButtonImports],
  providers: [provideIcons({ lucideChevronLeft, lucideChevronRight })],
  templateUrl: './meeting-navigation.html',
})
export class MeetingNavigation {
  /** The date of the meeting that the sheet shows. */
  readonly meetingDate = input.required<Date>();

  /** The date of the latest meeting. The app has no link to a later meeting. */
  readonly latestMeetingDate = input.required<Date>();

  /** The app path of the meeting one week earlier. */
  protected readonly previousMeetingPath = computed(() =>
    toAttendancePath(addWeeks(this.meetingDate(), -1)),
  );

  /** The app path of the meeting one week later. */
  protected readonly nextMeetingPath = computed(() =>
    toAttendancePath(addWeeks(this.meetingDate(), 1)),
  );

  /** True on the latest meeting. The next link is then disabled. */
  protected readonly isLatestMeeting = computed(
    () => this.meetingDate() >= this.latestMeetingDate(),
  );
}
