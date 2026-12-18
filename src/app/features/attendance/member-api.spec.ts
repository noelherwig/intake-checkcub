import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MemberApi } from './member-api';
import { type Member } from './member.types';

const CUBS: Member[] = [
  { id: 'cub-a', name: 'Ada Example' },
  { id: 'cub-b', name: 'Ben Example' },
];

describe('MemberApi', () => {
  it('should load the members from the members endpoint', async () => {
    const { memberApi, httpTesting } = createMemberApi();

    httpTesting.expectOne({ method: 'GET', url: 'api/members' }).flush(CUBS);
    await TestBed.inject(ApplicationRef).whenStable();

    expect(memberApi.members.value()).toEqual(CUBS);
  });

  it('should give an error when the members endpoint fails', async () => {
    const { memberApi, httpTesting } = createMemberApi();

    httpTesting
      .expectOne('api/members')
      .flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    await TestBed.inject(ApplicationRef).whenStable();

    expect(memberApi.members.error()).toBeDefined();
  });
});

function createMemberApi() {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
  const memberApi = TestBed.inject(MemberApi);
  const httpTesting = TestBed.inject(HttpTestingController);
  TestBed.tick();
  return { memberApi, httpTesting };
}
