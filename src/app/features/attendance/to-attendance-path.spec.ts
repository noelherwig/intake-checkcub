import { toAttendancePath } from './to-attendance-path';

describe('toAttendancePath', () => {
  it('should give the app path of the attendance of the meeting date', () => {
    const friday = new Date(2026, 11, 4);

    const attendancePath = toAttendancePath(friday);

    expect(attendancePath).toBe('/attendance/2026-12-04');
  });
});
