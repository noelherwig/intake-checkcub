import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AttendanceApi } from './attendance-api';
import { type Attendance } from './attendance';

const FRIDAY_11_DECEMBER_2026 = new Date(2026, 11, 11);

const SAVED_ATTENDANCE: Attendance = { presentMemberIds: ['member-a', 'member-b'] };

describe('AttendanceApi', () => {
  it('should load the attendance of the meeting date', async () => {
    const { attendanceApi, httpTesting } = createAttendanceApi();

    const attendancePromise = firstValueFrom(attendanceApi.getAttendance(FRIDAY_11_DECEMBER_2026));
    httpTesting
      .expectOne({ method: 'GET', url: 'api/attendance/2026-12-11' })
      .flush(SAVED_ATTENDANCE);

    expect(await attendancePromise).toEqual(SAVED_ATTENDANCE);
  });

  it('should save the full attendance of the meeting date', async () => {
    const { attendanceApi, httpTesting } = createAttendanceApi();

    const savePromise = firstValueFrom(
      attendanceApi.saveAttendance(FRIDAY_11_DECEMBER_2026, SAVED_ATTENDANCE),
    );
    const saveRequest = httpTesting.expectOne({ method: 'PUT', url: 'api/attendance/2026-12-11' });
    saveRequest.flush(null, { status: 204, statusText: 'No Content' });

    expect(saveRequest.request.body).toEqual(SAVED_ATTENDANCE);
    await expect(savePromise).resolves.toBeNull();
  });
});

function createAttendanceApi() {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
  const attendanceApi = TestBed.inject(AttendanceApi);
  const httpTesting = TestBed.inject(HttpTestingController);
  return { attendanceApi, httpTesting };
}
