import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { MemberApi } from './member-api';
import { type Member } from './member';

const MEMBERS: Member[] = [
  { id: 'member-a', name: 'Ada Example' },
  { id: 'member-b', name: 'Ben Example' },
];

describe('MemberApi', () => {
  it('should load the members from the members endpoint', async () => {
    const { memberApi, httpTesting } = createMemberApi();

    const membersPromise = firstValueFrom(memberApi.getMembers());
    httpTesting.expectOne({ method: 'GET', url: 'api/members' }).flush(MEMBERS);

    expect(await membersPromise).toEqual(MEMBERS);
  });

  it('should give an HTTP error when the members endpoint fails', async () => {
    const { memberApi, httpTesting } = createMemberApi();

    const membersPromise = firstValueFrom(memberApi.getMembers());
    httpTesting
      .expectOne('api/members')
      .flush('Server error', { status: 500, statusText: 'Internal Server Error' });

    await expect(membersPromise).rejects.toBeInstanceOf(HttpErrorResponse);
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
