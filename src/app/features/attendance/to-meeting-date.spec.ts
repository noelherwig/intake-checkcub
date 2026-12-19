import { toMeetingDate } from './to-meeting-date';
import { WEEKDAY } from './weekday';

const FRIDAY_11_DECEMBER_2026 = new Date(2026, 11, 11);

describe('toMeetingDate', () => {
  describe('Valid meeting date', () => {
    it('should return midnight of an earlier meeting day', () => {
      const meetingDate = toMeetingDate('2026-12-04', FRIDAY_11_DECEMBER_2026, WEEKDAY.friday);

      expect(meetingDate).toEqual(new Date(2026, 11, 4));
    });

    it('should return the latest meeting day', () => {
      const meetingDate = toMeetingDate('2026-12-11', FRIDAY_11_DECEMBER_2026, WEEKDAY.friday);

      expect(meetingDate).toEqual(new Date(2026, 11, 11));
    });

    it('should return a meeting day of a different meeting weekday', () => {
      const saturday12December = new Date(2026, 11, 12);

      const meetingDate = toMeetingDate('2026-12-05', saturday12December, WEEKDAY.saturday);

      expect(meetingDate).toEqual(new Date(2026, 11, 5));
    });
  });

  describe('Invalid meeting date', () => {
    it('should return undefined for text that is not a date', () => {
      const meetingDate = toMeetingDate('latest', FRIDAY_11_DECEMBER_2026, WEEKDAY.friday);

      expect(meetingDate).toBeUndefined();
    });

    it('should return undefined for a date without leading zeros', () => {
      const meetingDate = toMeetingDate('2026-12-4', FRIDAY_11_DECEMBER_2026, WEEKDAY.friday);

      expect(meetingDate).toBeUndefined();
    });

    it('should return undefined for a day that does not exist', () => {
      const meetingDate = toMeetingDate('2026-02-30', FRIDAY_11_DECEMBER_2026, WEEKDAY.friday);

      expect(meetingDate).toBeUndefined();
    });

    it('should return undefined for a day that is not the meeting weekday', () => {
      const meetingDate = toMeetingDate('2026-12-08', FRIDAY_11_DECEMBER_2026, WEEKDAY.friday);

      expect(meetingDate).toBeUndefined();
    });

    it('should return undefined for a meeting day after the latest meeting', () => {
      const meetingDate = toMeetingDate('2026-12-18', FRIDAY_11_DECEMBER_2026, WEEKDAY.friday);

      expect(meetingDate).toBeUndefined();
    });
  });
});
