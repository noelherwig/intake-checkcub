import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { type Observable } from 'rxjs';
import { type Member } from './member';

/** Calls the member endpoints of the API. The service keeps no state. */
@Service()
export class MemberApi {
  private readonly http = inject(HttpClient);

  /**
   * Loads the members from `GET api/members`. The relative URL resolves against the base href, so the
   * request also works under a GitHub Pages path.
   *
   * @returns The members in alphabetical order of their names. The API sorts them. The request
   *   starts when a subscriber subscribes.
   */
  getMembers(): Observable<Member[]> {
    return this.http.get<Member[]>('api/members');
  }
}
