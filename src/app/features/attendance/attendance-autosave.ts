import { inject, Service, type Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  catchError,
  concatMap,
  debounceTime,
  filter,
  groupBy,
  map,
  merge,
  mergeMap,
  type Observable,
  of,
  startWith,
  Subject,
} from 'rxjs';
import { AttendanceApi } from './attendance-api';

/**
 * The pause without taps, in milliseconds, before the autosave saves the attendance (ADR-0003). A
 * test with a real roll call decides the final value. Change only this value.
 */
const AUTOSAVE_DELAY_MS = 1500;

/** The status of a save. The status is `idle` before the first save. */
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'failed';

/** The full attendance of one meeting, as the autosave sends it. */
interface SaveRequest {
  meetingDate: Date;
  presentMemberIds: ReadonlySet<string>;
}

/** The status of the last save, with the request of that save. */
interface LastSave {
  request?: SaveRequest;
  status: SaveStatus;
}

/**
 * Saves the attendance after a pause without changes (ADR-0003). Each meeting has its own pause,
 * so a change of a different meeting does not cancel a pending save. Each save sends the full
 * attendance of one meeting, and the saves stay in order, so the last save wins. The attendance
 * sheet provides one instance for each sheet.
 */
@Service({ autoProvided: false })
export class AttendanceAutosave {
  private readonly attendanceApi = inject(AttendanceApi);

  /** Each change of the attendance, with its meeting date. */
  private readonly changes = new Subject<SaveRequest>();

  /** Each "Try again" after a failed save. A retry saves at once, without the pause. */
  private readonly retries = new Subject<void>();

  /** The last save. A retry sends the request of this save again. */
  private readonly lastSave: Signal<LastSave> = toSignal(
    merge(
      this.changes.pipe(
        groupBy((change) => change.meetingDate.getTime()),
        mergeMap((meetingChanges) => meetingChanges.pipe(debounceTime(AUTOSAVE_DELAY_MS))),
      ),
      this.retries.pipe(
        map(() => this.lastSave().request),
        filter((request) => request !== undefined),
      ),
    ).pipe(
      concatMap((request) =>
        toSaveStatus(
          this.attendanceApi.saveAttendance(request.meetingDate, {
            presentMemberIds: [...request.presentMemberIds],
          }),
        ).pipe(map((status): LastSave => ({ request, status }))),
      ),
    ),
    { initialValue: { status: 'idle' } },
  );

  /**
   * Saves the full attendance of a meeting after the pause. A new change of the same meeting
   * starts the pause again.
   *
   * @param meetingDate The date of the meeting.
   * @param presentMemberIds The ids of all members that are present at the meeting.
   */
  saveLater(meetingDate: Date, presentMemberIds: ReadonlySet<string>): void {
    this.changes.next({ meetingDate, presentMemberIds });
  }

  /** Sends the failed save again, at once. The save keeps its own meeting date. */
  retry(): void {
    this.retries.next();
  }

  /**
   * Gives the status to show on the sheet of a meeting. A "Saved" of a different meeting is not
   * shown. "Saving…" and a failed save stay visible, so the leader can try again (ADR-0003).
   *
   * @param meetingDate The date of the meeting that the sheet shows.
   * @returns The status of the last save for that sheet.
   */
  getSaveStatus(meetingDate: Date): SaveStatus {
    const { request, status } = this.lastSave();
    const isOtherMeeting =
      request !== undefined && request.meetingDate.getTime() !== meetingDate.getTime();
    return status === 'saved' && isOtherMeeting ? 'idle' : status;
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
