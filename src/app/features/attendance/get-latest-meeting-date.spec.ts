import { getLatestMeetingDate } from './get-latest-meeting-date';
import { WEEKDAY } from './weekday';

describe('getLatestMeetingDate', () => {
  it('should return the same day on the meeting day', () => {
    const friday = new Date(2026, 11, 11);

    const meetingDate = getLatestMeetingDate(friday, WEEKDAY.friday);

    expect(meetingDate).toEqual(new Date(2026, 11, 11));
  });

  it('should return the meeting day before a later weekday', () => {
    const tuesday = new Date(2026, 11, 15);

    const meetingDate = getLatestMeetingDate(tuesday, WEEKDAY.friday);

    expect(meetingDate).toEqual(new Date(2026, 11, 11));
  });

  it('should go back six days on the day before the meeting day', () => {
    const thursday = new Date(2026, 11, 17);

    const meetingDate = getLatestMeetingDate(thursday, WEEKDAY.friday);

    expect(meetingDate).toEqual(new Date(2026, 11, 11));
  });

  it('should return the day before on the day after the meeting day', () => {
    const saturday = new Date(2026, 11, 19);

    const meetingDate = getLatestMeetingDate(saturday, WEEKDAY.friday);

    expect(meetingDate).toEqual(new Date(2026, 11, 18));
  });

  it('should return the latest day of a different meeting weekday', () => {
    const tuesday = new Date(2026, 11, 15);

    const meetingDate = getLatestMeetingDate(tuesday, WEEKDAY.saturday);

    expect(meetingDate).toEqual(new Date(2026, 11, 12));
  });

  it('should go back across a year boundary', () => {
    const tuesday = new Date(2027, 0, 5);

    const meetingDate = getLatestMeetingDate(tuesday, WEEKDAY.friday);

    expect(meetingDate).toEqual(new Date(2027, 0, 1));
  });

  it('should return midnight of the meeting day late on the meeting day', () => {
    const lateFriday = new Date(2026, 11, 11, 23, 59);

    const meetingDate = getLatestMeetingDate(lateFriday, WEEKDAY.friday);

    expect(meetingDate).toEqual(new Date(2026, 11, 11));
  });
});
