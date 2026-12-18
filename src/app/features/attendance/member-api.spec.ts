import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MemberApi } from './member-api';
import { type Member } from './member';

const CUBS: Member[] = [
  { id: 'cub-a', name: 'Ada Example' },
  { id: 'cub-b', name: 'Ben Example' },
];

describe('MemberApi', () => {
  it('should load the members from the members endpoint', () => {
    const { memberApi, httpTesting } = createMemberApi();
    let loadedMembers: Member[] | undefined;

    memberApi.getMembers().subscribe((members) => (loadedMembers = members));
    httpTesting.expectOne({ method: 'GET', url: 'api/members' }).flush(CUBS);

    expect(loadedMembers).toEqual(CUBS);
  });

  it('should give an error when the members endpoint fails', () => {
    const { memberApi, httpTesting } = createMemberApi();
    let loadError: unknown;

    memberApi.getMembers().subscribe({ error: (error: unknown) => (loadError = error) });
    httpTesting
      .expectOne('api/members')
      .flush('Server error', { status: 500, statusText: 'Internal Server Error' });

    expect(loadError).toBeDefined();
  });
});

function createMemberApi() {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
  const memberApi = TestBed.inject(MemberApi);
  const httpTesting = TestBed.inject(HttpTestingController);
  return { memberApi, httpTesting };
}
