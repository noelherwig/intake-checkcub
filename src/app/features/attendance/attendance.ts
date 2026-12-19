import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NOW } from '@core/clock/clock-tokens';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmToggleImports } from '@spartan-ng/helm/toggle';
import { getLatestMeetingDate } from './get-latest-meeting-date';
import { MEETING_WEEKDAY } from './meeting-weekday';
import { MemberApi } from './member-api';

/**
 * The attendance page. A leader marks each cub as present or absent for the latest meeting. The
 * page keeps the status in its state. It does not save the status yet.
 */
@Component({
  selector: 'app-attendance',
  imports: [DatePipe, HlmAlertImports, HlmSpinnerImports, HlmToggleImports],
  templateUrl: './attendance.html',
})
export class Attendance {
  private readonly memberApi = inject(MemberApi);

  /** The date of the latest meeting. The page shows and changes the attendance of this date. */
  protected readonly meetingDate = getLatestMeetingDate(inject(NOW)(), MEETING_WEEKDAY);

  /** The cubs, with the loading and error state. Each visit to the page loads them again. */
  protected readonly members = rxResource({
    stream: () => this.memberApi.getMembers(),
    defaultValue: [],
  });

  /** The ids of the cubs that are present. All cubs are absent at the start. */
  protected readonly presentCubIds = signal<ReadonlySet<string>>(new Set());

  protected setPresence(cubId: string, isPresent: boolean): void {
    this.presentCubIds.update((presentCubIds) => {
      const updatedCubIds = new Set(presentCubIds);

      if (isPresent) {
        updatedCubIds.add(cubId);
      } else {
        updatedCubIds.delete(cubId);
      }

      return updatedCubIds;
    });
  }
}
