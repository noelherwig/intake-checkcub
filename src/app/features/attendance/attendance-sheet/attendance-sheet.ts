import { DatePipe } from '@angular/common';
import { Component, computed, inject, linkedSignal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';
import { NOW } from '@core/clock/clock-tokens';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmToggleImports } from '@spartan-ng/helm/toggle';
import {
  catchError,
  concatMap,
  debounceTime,
  map,
  merge,
  type Observable,
  of,
  startWith,
  Subject,
} from 'rxjs';
import { AttendanceApi } from '../attendance-api';
import { type Attendance } from '../attendance';
import { getLatestMeetingDate } from '../get-latest-meeting-date';
import { MemberApi } from '../member-api';
import { WEEKDAY } from '../weekday';

/**
 * The weekday of the group meeting: Friday (ADR-0001). Change only this value when the group
 * meets on a different day.
 */
const MEETING_WEEKDAY = WEEKDAY.friday;

/**
 * The pause without taps, in milliseconds, before the sheet saves the attendance (ADR-0003). A
 * test with a real roll call decides the final value. Change only this value.
 */
const AUTOSAVE_DELAY_MS = 1500;

/** The attendance of a meeting that has no saved attendance yet. */
const NO_SAVED_ATTENDANCE: Attendance = { presentMemberIds: [] };

/** The status of the autosave. The sheet shows no status before the first save. */
type SaveStatus = 'idle' | 'saving' | 'saved' | 'failed';

/**
 * The attendance sheet of the latest meeting. A leader marks each member as present or absent. The
 * sheet loads the saved attendance. After a pause without taps, it saves the full attendance
 * (ADR-0003). After a failed save, the leader can try again.
 */
@Component({
  selector: 'app-attendance-sheet',
  imports: [
    DatePipe,
    NgIcon,
    HlmAlertImports,
    HlmButtonImports,
    HlmSpinnerImports,
    HlmToggleImports,
  ],
  providers: [provideIcons({ lucideCheck })],
  templateUrl: './attendance-sheet.html',
  host: { class: 'flex flex-col gap-6' },
})
export class AttendanceSheet {
  private readonly memberApi = inject(MemberApi);
  private readonly attendanceApi = inject(AttendanceApi);

  /** The date of the latest meeting. The sheet shows and changes the attendance of this date. */
  protected readonly meetingDate = getLatestMeetingDate(inject(NOW)(), MEETING_WEEKDAY);

  /** The members, with the loading and error state. Each new sheet loads them again. */
  protected readonly memberList = rxResource({
    stream: () => this.memberApi.getMembers(),
    defaultValue: [],
  });

  /** The saved attendance of the meeting, with the loading and error state. */
  protected readonly savedAttendance = rxResource({
    stream: () => this.attendanceApi.getAttendance(this.meetingDate),
    defaultValue: NO_SAVED_ATTENDANCE,
  });

  /** True while the members or the saved attendance load. */
  protected readonly isLoading = computed(
    () => this.memberList.isLoading() || this.savedAttendance.isLoading(),
  );

  /** The ids of the members that are present. The saved attendance gives the start value. */
  private readonly presentMemberIds = linkedSignal<ReadonlySet<string>>(
    () => new Set(this.savedAttendance.value().presentMemberIds),
  );

  /** Each change of the attendance. The autosave waits for a pause in these changes. */
  private readonly attendanceChanges = new Subject<ReadonlySet<string>>();

  /** Each "Try again" after a failed save. A retry saves at once, without the pause. */
  private readonly retries = new Subject<void>();

  /**
   * The status of the autosave. Each save sends the full attendance. `concatMap` keeps the saves
   * in order, so the last save wins.
   */
  protected readonly saveStatus = toSignal(
    merge(
      this.attendanceChanges.pipe(debounceTime(AUTOSAVE_DELAY_MS)),
      this.retries.pipe(map(() => this.presentMemberIds())),
    ).pipe(
      concatMap((presentMemberIds) =>
        toSaveStatus(
          this.attendanceApi.saveAttendance(this.meetingDate, {
            presentMemberIds: [...presentMemberIds],
          }),
        ),
      ),
    ),
    { initialValue: 'idle' },
  );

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
    this.attendanceChanges.next(this.presentMemberIds());
  }

  protected retrySave(): void {
    this.retries.next();
  }
}

// A failed save gives `failed` and completes, so the autosave can start a new save after it.
function toSaveStatus(saveRequest: Observable<unknown>): Observable<SaveStatus> {
  return saveRequest.pipe(
    map((): SaveStatus => 'saved'),
    catchError(() => of<SaveStatus>('failed')),
    startWith<SaveStatus>('saving'),
  );
}
