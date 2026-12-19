import { NOW } from '@core/clock/clock-tokens';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { NEVER, type Observable, of, Subject, throwError } from 'rxjs';
import { AttendanceSheet } from './attendance-sheet';
import { AttendanceApi } from '../attendance-api';
import { type Attendance } from '../attendance';
import { MemberApi } from '../member-api';
import { type Member } from '../member';

const MEMBERS: Member[] = [
  { id: 'member-a', name: 'Ada Example' },
  { id: 'member-b', name: 'Ben Example' },
];

const TUESDAY_15_DECEMBER_2026 = new Date(2026, 11, 15, 19, 30);

const FRIDAY_11_DECEMBER_2026 = new Date(2026, 11, 11);

const NO_SAVED_ATTENDANCE: Attendance = { presentMemberIds: [] };

const FAILED_SAVE_RESULT = throwError(() => new Error('The save failed'));

describe('AttendanceSheet', () => {
  describe('Meeting date', () => {
    it('should show the date of the latest Friday', async () => {
      await renderAttendanceSheet(of(MEMBERS));

      expect(screen.getByText('Friday 11 December 2026')).toBeInTheDocument();
    });

    it('should show the date of the latest Friday while the members load', async () => {
      await renderAttendanceSheet(NEVER);

      expect(screen.getByText('Friday 11 December 2026')).toBeInTheDocument();
    });
  });

  describe('Loading', () => {
    it('should show a loading status while the members load', async () => {
      await renderAttendanceSheet(NEVER);

      expect(screen.getByRole('status', { name: 'Loading the members' })).toBeInTheDocument();
    });

    it('should show a loading status while the saved attendance loads', async () => {
      await renderAttendanceSheet(of(MEMBERS), { savedAttendance: NEVER });

      expect(screen.getByRole('status', { name: 'Loading the members' })).toBeInTheDocument();
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });

    it('should show the saved present members as present', async () => {
      await renderAttendanceSheet(of(MEMBERS), {
        savedAttendance: of({ presentMemberIds: ['member-b'] }),
      });

      expect(
        screen.getByRole('button', { name: 'Ada Example', pressed: false }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'Ben Example', pressed: true }),
      ).toBeInTheDocument();
      expect(screen.getByText('1 of 2 present')).toBeInTheDocument();
    });

    it('should show an error message when the members do not load', async () => {
      await renderAttendanceSheet(throwError(() => new Error('Server error')));

      expect(screen.getByRole('alert')).toHaveTextContent('The members did not load.');
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
      expect(screen.queryByText(/present$/)).not.toBeInTheDocument();
    });

    it('should show an error message when the saved attendance does not load', async () => {
      await renderAttendanceSheet(of(MEMBERS), {
        savedAttendance: throwError(() => new Error('Server error')),
      });

      expect(screen.getByRole('alert')).toHaveTextContent('The attendance did not load.');
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });
  });

  describe('Presence', () => {
    it('should show a button with the name of each member in a list', async () => {
      await renderAttendanceSheet(of(MEMBERS));

      const memberButtons = within(screen.getByRole('list')).getAllByRole('button');

      expect(memberButtons).toHaveLength(2);
      expect(memberButtons[0]).toHaveAccessibleName('Ada Example');
      expect(memberButtons[1]).toHaveAccessibleName('Ben Example');
    });

    it('should show each member as absent at the start', async () => {
      await renderAttendanceSheet(of(MEMBERS));

      expect(
        screen.getByRole('button', { name: 'Ada Example', pressed: false }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'Ben Example', pressed: false }),
      ).toBeInTheDocument();
    });

    it('should show that no member is present at the start', async () => {
      await renderAttendanceSheet(of(MEMBERS));

      expect(screen.getByText('0 of 2 present')).toBeInTheDocument();
    });

    it('should mark a member as present after a tap', async () => {
      const user = userEvent.setup();
      await renderAttendanceSheet(of(MEMBERS));

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));

      expect(
        screen.getByRole('button', { name: 'Ada Example', pressed: true }),
      ).toBeInTheDocument();
      expect(screen.getByText('1 of 2 present')).toBeInTheDocument();
    });

    it('should mark a present member as absent after a second tap', async () => {
      const user = userEvent.setup();
      await renderAttendanceSheet(of(MEMBERS));
      await user.click(screen.getByRole('button', { name: 'Ada Example' }));

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));

      expect(
        screen.getByRole('button', { name: 'Ada Example', pressed: false }),
      ).toBeInTheDocument();
      expect(screen.getByText('0 of 2 present')).toBeInTheDocument();
    });
  });

  describe('Autosave', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('should not show a save status before the first tap', async () => {
      await renderAttendanceSheet(of(MEMBERS));

      expect(screen.queryByText('Saved')).not.toBeInTheDocument();
      expect(screen.queryByText('Saving…')).not.toBeInTheDocument();
    });

    it('should not save the attendance directly after a tap', async () => {
      const user = setUpUserWithFakeTimers();
      const { saveAttendanceSpy } = await renderAttendanceSheet(of(MEMBERS));

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));

      expect(saveAttendanceSpy).not.toHaveBeenCalled();
    });

    it('should save the full attendance after the pause', async () => {
      const user = setUpUserWithFakeTimers();
      const { fixture, saveAttendanceSpy } = await renderAttendanceSheet(of(MEMBERS), {
        savedAttendance: of({ presentMemberIds: ['member-b'] }),
      });

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);

      expect(saveAttendanceSpy).toHaveBeenCalledExactlyOnceWith(FRIDAY_11_DECEMBER_2026, {
        presentMemberIds: ['member-b', 'member-a'],
      });
    });

    it('should save one time after fast taps', async () => {
      const user = setUpUserWithFakeTimers();
      const { fixture, saveAttendanceSpy } = await renderAttendanceSheet(of(MEMBERS));

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await user.click(screen.getByRole('button', { name: 'Ben Example' }));
      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);

      expect(saveAttendanceSpy).toHaveBeenCalledExactlyOnceWith(FRIDAY_11_DECEMBER_2026, {
        presentMemberIds: ['member-b'],
      });
    });

    it('should show that the app saves the attendance while the save runs', async () => {
      const user = setUpUserWithFakeTimers();
      const { fixture } = await renderAttendanceSheet(of(MEMBERS), { saveResult: NEVER });

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);

      expect(screen.getByText('Saving…')).toBeInTheDocument();
    });

    it('should show that the attendance is saved after the save', async () => {
      const user = setUpUserWithFakeTimers();
      const saveResult = new Subject<null>();
      const { fixture } = await renderAttendanceSheet(of(MEMBERS), { saveResult });
      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);

      saveResult.next(null);
      saveResult.complete();
      fixture.detectChanges();

      expect(screen.getByText('Saved')).toBeInTheDocument();
      expect(screen.queryByText('Saving…')).not.toBeInTheDocument();
    });
  });

  describe('Failed save', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('should show that the save failed when the API returns an error', async () => {
      const user = setUpUserWithFakeTimers();
      const { fixture } = await renderAttendanceSheet(of(MEMBERS), {
        saveResult: FAILED_SAVE_RESULT,
      });

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);

      expect(screen.getByRole('status')).toHaveTextContent('Save failed, try again');
    });

    it('should not show a try again button after a successful save', async () => {
      const user = setUpUserWithFakeTimers();
      const { fixture } = await renderAttendanceSheet(of(MEMBERS));

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);

      expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
    });

    it('should show a try again button after a failed save', async () => {
      const user = setUpUserWithFakeTimers();
      const { fixture } = await renderAttendanceSheet(of(MEMBERS), {
        saveResult: FAILED_SAVE_RESULT,
      });

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);

      expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    });

    it('should save the full attendance again without the pause after try again', async () => {
      const user = setUpUserWithFakeTimers();
      const { fixture, saveAttendanceSpy } = await renderAttendanceSheet(of(MEMBERS), {
        saveResult: FAILED_SAVE_RESULT,
      });
      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);
      saveAttendanceSpy.mockReturnValue(of(null));

      await user.click(screen.getByRole('button', { name: 'Try again' }));

      expect(saveAttendanceSpy).toHaveBeenCalledTimes(2);
      expect(saveAttendanceSpy).toHaveBeenLastCalledWith(FRIDAY_11_DECEMBER_2026, {
        presentMemberIds: ['member-a'],
      });
    });

    it('should show that the attendance is saved after a successful retry', async () => {
      const user = setUpUserWithFakeTimers();
      const { fixture, saveAttendanceSpy } = await renderAttendanceSheet(of(MEMBERS), {
        saveResult: FAILED_SAVE_RESULT,
      });
      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);
      saveAttendanceSpy.mockReturnValue(of(null));

      await user.click(screen.getByRole('button', { name: 'Try again' }));
      fixture.detectChanges();

      expect(screen.getByRole('status')).toHaveTextContent('Saved');
      expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
    });

    it('should save the full attendance after a new tap that follows a failed save', async () => {
      const user = setUpUserWithFakeTimers();
      const { fixture, saveAttendanceSpy } = await renderAttendanceSheet(of(MEMBERS), {
        saveResult: FAILED_SAVE_RESULT,
      });
      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);
      saveAttendanceSpy.mockReturnValue(of(null));

      await user.click(screen.getByRole('button', { name: 'Ben Example' }));
      await waitForAutosave(fixture);

      expect(saveAttendanceSpy).toHaveBeenLastCalledWith(FRIDAY_11_DECEMBER_2026, {
        presentMemberIds: ['member-a', 'member-b'],
      });
      expect(screen.getByRole('status')).toHaveTextContent('Saved');
    });
  });
});

async function renderAttendanceSheet(
  members: Observable<Member[]>,
  {
    savedAttendance = of(NO_SAVED_ATTENDANCE),
    saveResult = of(null),
  }: { savedAttendance?: Observable<Attendance>; saveResult?: Observable<null> } = {},
) {
  const fakeMemberApi: Pick<MemberApi, 'getMembers'> = { getMembers: () => members };
  const saveAttendanceSpy = vi.fn<AttendanceApi['saveAttendance']>(() => saveResult);
  const fakeAttendanceApi: Pick<AttendanceApi, 'getAttendance' | 'saveAttendance'> = {
    getAttendance: () => savedAttendance,
    saveAttendance: saveAttendanceSpy,
  };
  const renderResult = await render(AttendanceSheet, {
    providers: [
      { provide: MemberApi, useValue: fakeMemberApi },
      { provide: AttendanceApi, useValue: fakeAttendanceApi },
      { provide: NOW, useValue: () => TUESDAY_15_DECEMBER_2026 },
    ],
  });
  return { ...renderResult, saveAttendanceSpy };
}

function setUpUserWithFakeTimers() {
  vi.useFakeTimers();
  return userEvent.setup({ advanceTimers: (delay) => vi.advanceTimersByTime(delay) });
}

async function waitForAutosave(fixture: { detectChanges: () => void }) {
  await vi.runOnlyPendingTimersAsync();
  fixture.detectChanges();
}
