import { provideRouter } from '@angular/router';
import { NOW } from '@core/clock/clock-tokens';
import { AttendanceApi } from '@features/attendance/attendance-api';
import { MemberApi } from '@features/attendance/member-api';
import { render, screen } from '@testing-library/angular';
import { NEVER } from 'rxjs';
import { Attendance } from './attendance';

const TUESDAY_15_DECEMBER_2026 = new Date(2026, 11, 15, 19, 30);

describe('Attendance', () => {
  it('should show the main heading', async () => {
    await renderAttendance();

    expect(screen.getByRole('heading', { level: 1, name: 'Attendance' })).toBeInTheDocument();
  });

  it('should show the attendance sheet of the meeting date', async () => {
    await renderAttendance();

    expect(screen.getByText('Friday 4 December 2026')).toBeInTheDocument();
  });
});

async function renderAttendance() {
  const fakeMemberApi: Pick<MemberApi, 'getMembers'> = { getMembers: () => NEVER };
  const fakeAttendanceApi: Pick<AttendanceApi, 'getAttendance' | 'saveAttendance'> = {
    getAttendance: () => NEVER,
    saveAttendance: () => NEVER,
  };
  return render(Attendance, {
    inputs: { meetingDate: new Date(2026, 11, 4) },
    providers: [
      provideRouter([]),
      { provide: MemberApi, useValue: fakeMemberApi },
      { provide: AttendanceApi, useValue: fakeAttendanceApi },
      { provide: NOW, useValue: () => TUESDAY_15_DECEMBER_2026 },
    ],
  });
}
