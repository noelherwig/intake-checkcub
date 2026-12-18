import { httpResource } from '@angular/common/http';
import { Service } from '@angular/core';
import { type Member } from './member.types';

/** Loads the member list from the API. Components read the state from `members`. */
@Service()
export class MemberApi {
  /**
   * The cubs from `GET api/members`, with the loading and error state. The relative URL resolves
   * against the base href, so the request also works under a GitHub Pages path.
   */
  readonly members = httpResource<Member[]>(() => 'api/members', { defaultValue: [] });
}
