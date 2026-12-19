import { provideRouter } from '@angular/router';
import { render, screen, within } from '@testing-library/angular';
import { MeetingNavigation } from './meeting-navigation';

const FRIDAY_4_DECEMBER_2026 = new Date(2026, 11, 4);

const FRIDAY_11_DECEMBER_2026 = new Date(2026, 11, 11);

describe('MeetingNavigation', () => {
  it('should show the links in a navigation landmark for the meetings', async () => {
    await renderMeetingNavigation(FRIDAY_4_DECEMBER_2026);

    const meetingNavigation = screen.getByRole('navigation', { name: 'Meetings' });

    expect(within(meetingNavigation).getAllByRole('link')).toHaveLength(2);
  });

  describe('Previous meeting', () => {
    it('should link to the meeting one week earlier', async () => {
      await renderMeetingNavigation(FRIDAY_11_DECEMBER_2026);

      expect(screen.getByRole('link', { name: 'Previous meeting' })).toHaveAttribute(
        'href',
        '/attendance/2026-12-04',
      );
    });
  });

  describe('Next meeting', () => {
    it('should link to the meeting one week later on an earlier meeting', async () => {
      await renderMeetingNavigation(FRIDAY_4_DECEMBER_2026);

      const nextMeetingLink = screen.getByRole('link', { name: 'Next meeting' });

      expect(nextMeetingLink).toHaveAttribute('href', '/attendance/2026-12-11');
      expect(nextMeetingLink).not.toHaveAttribute('aria-disabled');
    });

    it('should show a disabled link without a target on the latest meeting', async () => {
      await renderMeetingNavigation(FRIDAY_11_DECEMBER_2026);

      const nextMeetingLink = screen.getByRole('link', { name: 'Next meeting' });

      expect(nextMeetingLink).toHaveAttribute('aria-disabled', 'true');
      expect(nextMeetingLink).not.toHaveAttribute('href');
    });
  });
});

async function renderMeetingNavigation(meetingDate: Date) {
  return render(MeetingNavigation, {
    inputs: { meetingDate, latestMeetingDate: FRIDAY_11_DECEMBER_2026 },
    providers: [provideRouter([])],
  });
}
