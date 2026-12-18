import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmItemImports } from '@spartan-ng/helm/item';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { MemberApi } from './member-api';

/** The attendance page. It shows the list of cubs from the API. */
@Component({
  selector: 'app-attendance',
  imports: [HlmAlertImports, HlmItemImports, HlmSpinnerImports],
  templateUrl: './attendance.html',
})
export class Attendance {
  private readonly memberApi = inject(MemberApi);

  /** The cubs, with the loading and error state. Each visit to the page loads them again. */
  protected readonly members = rxResource({
    stream: () => this.memberApi.getMembers(),
    defaultValue: [],
  });
}
