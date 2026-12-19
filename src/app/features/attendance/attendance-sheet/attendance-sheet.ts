import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';
import { NOW } from '@core/clock/clock-tokens';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmToggleImports } from '@spartan-ng/helm/toggle';
import { AttendanceApi } from '../attendance-api';
import { AttendanceAutosave } from '../attendance-autosave';
import { type Attendance } from '../attendance';
import { getLatestMeetingDate } from '../get-latest-meeting-date';
import { MEETING_WEEKDAY } from '../meeting-weekday';
import { MemberApi } from '../member-api';
import { MeetingNavigation } from './meeting-navigation/meeting-navigation';

/** The attendance of a meeting that has no saved attendance yet. */
const NO_SAVED_ATTENDANCE: Attendance = { presentMemberIds: [] };

/** The number of placeholder rows while the members load. The real number is not known yet. */
const PLACEHOLDER_ROW_COUNT = 8;

/**
 * The attendance sheet of one meeting. A leader marks each member as present or absent. The sheet
 * loads the saved attendance, and `AttendanceAutosave` saves each change (ADR-0003). After a
 * failed save, the leader can try again. The links of the sheet open the other meetings.
 */
@Component({
  selector: 'app-attendance-sheet',
  imports: [
    DatePipe,
    NgIcon,
    HlmAlertImports,
    HlmButtonImports,
    HlmSkeletonImports,
    HlmToggleImports,
    MeetingNavigation,
  ],
  providers: [AttendanceAutosave, provideIcons({ lucideCheck })],
  templateUrl: './attendance-sheet.html',
  host: { class: 'flex flex-col gap-6' },
})
export class AttendanceSheet {
  private readonly memberApi = inject(MemberApi);
  private readonly attendanceApi = inject(AttendanceApi);
  private readonly autosave = inject(AttendanceAutosave);

  /** The date of the meeting. The sheet shows and changes the attendance of this date. */
  readonly meetingDate = input.required<Date>();

  /** The date of the latest meeting. The app has no meetings in the future. */
  protected readonly latestMeetingDate = getLatestMeetingDate(inject(NOW)(), MEETING_WEEKDAY);

  /** The members, with the loading and error state. Each new sheet loads them again. */
  protected readonly memberList = rxResource({
    stream: () => this.memberApi.getMembers(),
    defaultValue: [],
  });

  /** The saved attendance of the meeting, with the loading and error state. */
  protected readonly savedAttendance = rxResource({
    params: () => this.meetingDate(),
    stream: ({ params: meetingDate }) => this.attendanceApi.getAttendance(meetingDate),
    defaultValue: NO_SAVED_ATTENDANCE,
  });

  /** The placeholder rows that the sheet shows while the members load. */
  protected readonly placeholderRows = Array.from(
    { length: PLACEHOLDER_ROW_COUNT },
    (_, rowIndex) => rowIndex,
  );

  /** The ids of the members that are present. The saved attendance gives the start value. */
  private readonly presentMemberIds = linkedSignal<ReadonlySet<string>>(
    () => new Set(this.savedAttendance.value().presentMemberIds),
  );

  /** The status of the autosave for this meeting. */
  protected readonly saveStatus = computed(() => this.autosave.getSaveStatus(this.meetingDate()));

  /** True after a failed save. The sheet then shows the "Try again" button. */
  protected readonly isSaveFailed = computed(() => this.saveStatus() === 'failed');

  /** Each member with its status, in the order of the API. */
  protected readonly members = computed(() =>
    this.memberList.value().map((member) => ({
      ...member,
      isPresent: this.presentMemberIds().has(member.id),
    })),
  );

  /** The number of members that are present. */
  protected readonly presentMemberCount = computed(() => this.presentMemberIds().size);

  protected togglePresence(memberId: string): void {
    this.presentMemberIds.update((presentMemberIds) => {
      const updatedMemberIds = new Set(presentMemberIds);

      if (updatedMemberIds.has(memberId)) {
        updatedMemberIds.delete(memberId);
      } else {
        updatedMemberIds.add(memberId);
      }

      return updatedMemberIds;
    });
    this.autosave.saveLater(this.meetingDate(), this.presentMemberIds());
  }

  protected retrySave(): void {
    this.autosave.retry();
  }
}
