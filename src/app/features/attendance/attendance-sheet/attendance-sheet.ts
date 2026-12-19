import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';
import { NOW } from '@core/clock/clock-tokens';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmToggleImports } from '@spartan-ng/helm/toggle';
import { getLatestMeetingDate } from '../get-latest-meeting-date';
import { MemberApi } from '../member-api';
import { WEEKDAY } from '../weekday';

/**
 * The weekday of the group meeting: Friday (ADR-0001). Change only this value when the group
 * meets on a different day.
 */
const MEETING_WEEKDAY = WEEKDAY.friday;

/**
 * The attendance sheet of the latest meeting. A leader marks each cub as present or absent. The
 * sheet keeps the status in its state. It does not save the status yet.
 */
@Component({
  selector: 'app-attendance-sheet',
  imports: [DatePipe, NgIcon, HlmAlertImports, HlmSpinnerImports, HlmToggleImports],
  providers: [provideIcons({ lucideCheck })],
  templateUrl: './attendance-sheet.html',
  host: { class: 'flex flex-col gap-6' },
})
export class AttendanceSheet {
  private readonly memberApi = inject(MemberApi);

  /** The date of the latest meeting. The sheet shows and changes the attendance of this date. */
  protected readonly meetingDate = getLatestMeetingDate(inject(NOW)(), MEETING_WEEKDAY);

  /** The cubs, with the loading and error state. Each visit to the page loads them again. */
  protected readonly members = rxResource({
    stream: () => this.memberApi.getMembers(),
    defaultValue: [],
  });

  /** The ids of the cubs that are present. All cubs are absent at the start. */
  private readonly presentCubIds = signal<ReadonlySet<string>>(new Set());

  /** Each cub with its status, in the order of the API. */
  protected readonly cubs = computed(() =>
    this.members.value().map((member) => ({
      ...member,
      isPresent: this.presentCubIds().has(member.id),
    })),
  );

  /** The number of cubs that are present. */
  protected readonly presentCubCount = computed(() => this.presentCubIds().size);

  protected togglePresence(cubId: string): void {
    this.presentCubIds.update((presentCubIds) => {
      const updatedCubIds = new Set(presentCubIds);

      if (updatedCubIds.has(cubId)) {
        updatedCubIds.delete(cubId);
      } else {
        updatedCubIds.add(cubId);
      }

      return updatedCubIds;
    });
  }
}
