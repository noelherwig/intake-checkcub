import { type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NOW } from '@core/clock/clock-tokens';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { NEVER, type Observable, of, throwError } from 'rxjs';
import { AttendanceSheet } from './attendance-sheet';
import { AttendanceApi } from '../attendance-api';
import { AttendanceAutosave, type SaveStatus } from '../attendance-autosave';
import { type Attendance } from '../attendance';
import { MemberApi } from '../member-api';
import { type Member } from '../member';

const MEMBERS: Member[] = [
  { id: 'member-a', name: 'Ada Example' },
  { id: 'member-b', name: 'Ben Example' },
];

const TUESDAY_15_DECEMBER_2026 = new Date(2026, 11, 15, 19, 30);

const FRIDAY_11_DECEMBER_2026 = new Date(2026, 11, 11);

const FRIDAY_4_DECEMBER_2026 = new Date(2026, 11, 4);

const NO_SAVED_ATTENDANCE: Attendance = { presentMemberIds: [] };

describe('AttendanceSheet', () => {
  describe('Meeting date', () => {
    it('should show the date of the meeting', async () => {
      await renderAttendanceSheet(of(MEMBERS), { meetingDate: FRIDAY_4_DECEMBER_2026 });

      expect(screen.getByText('Friday 4 December 2026')).toBeInTheDocument();
    });

    it('should show the date of the meeting while the members load', async () => {
      await renderAttendanceSheet(NEVER);

      expect(screen.getByText('Friday 11 December 2026')).toBeInTheDocument();
    });
  });

  describe('Meeting links', () => {
    it('should show the links to the other meetings', async () => {
      await renderAttendanceSheet(of(MEMBERS));

      expect(screen.getByRole('navigation', { name: 'Meetings' })).toBeInTheDocument();
    });
  });

  describe('Loading', () => {
    it('should load the saved attendance of the meeting date', async () => {
      const { getAttendanceSpy } = await renderAttendanceSheet(of(MEMBERS), {
        meetingDate: FRIDAY_4_DECEMBER_2026,
      });

      expect(getAttendanceSpy).toHaveBeenCalledExactlyOnceWith(FRIDAY_4_DECEMBER_2026);
    });

    it('should show a loading status while the members load', async () => {
      await renderAttendanceSheet(NEVER);

      expect(screen.getByRole('status', { name: 'Loading the members' })).toBeInTheDocument();
    });

    it('should show hidden placeholder rows instead of the member list while the members load', async () => {
      await renderAttendanceSheet(NEVER);

      expect(screen.queryByRole('list')).not.toBeInTheDocument();
      expect(screen.queryByText(/present$/)).not.toBeInTheDocument();
    });

    it('should show the member names while the saved attendance loads', async () => {
      await renderAttendanceSheet(of(MEMBERS), { savedAttendance: NEVER });

      const memberButtons = within(screen.getByRole('list')).getAllByRole('button');

      expect(memberButtons[0]).toHaveAccessibleName('Ada Example');
      expect(memberButtons[1]).toHaveAccessibleName('Ben Example');
    });

    it('should mark the member list as busy and locked while the saved attendance loads', async () => {
      await renderAttendanceSheet(of(MEMBERS), { savedAttendance: NEVER });

      const memberList = screen.getByRole('list');

      expect(memberList).toHaveAttribute('aria-busy', 'true');
      expect(memberList).toHaveAttribute('inert');
    });

    it('should not show a status or a count while the saved attendance loads', async () => {
      await renderAttendanceSheet(of(MEMBERS), { savedAttendance: NEVER });

      expect(screen.queryByText('Absent')).not.toBeInTheDocument();
      expect(screen.queryByText(/present$/)).not.toBeInTheDocument();
    });

    it('should unlock the member list after the saved attendance loads', async () => {
      await renderAttendanceSheet(of(MEMBERS));

      const memberList = screen.getByRole('list');

      expect(memberList).toHaveAttribute('aria-busy', 'false');
      expect(memberList).not.toHaveAttribute('inert');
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
    it('should give each tap to the autosave with the meeting date', async () => {
      const user = userEvent.setup();
      const { saveLaterSpy } = await renderAttendanceSheet(of(MEMBERS), {
        savedAttendance: of({ presentMemberIds: ['member-b'] }),
      });

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));

      expect(saveLaterSpy).toHaveBeenCalledExactlyOnceWith(
        FRIDAY_11_DECEMBER_2026,
        new Set(['member-b', 'member-a']),
      );
    });

    it('should not show a save status before the first save', async () => {
      await renderAttendanceSheet(of(MEMBERS));

      expect(screen.getByRole('status')).toHaveTextContent('');
    });

    it('should show that the app saves the attendance while the save runs', async () => {
      await renderAttendanceSheet(of(MEMBERS), { saveStatus: 'saving' });

      expect(screen.getByRole('status')).toHaveTextContent('Saving…');
    });

    it('should show that the attendance is saved after the save', async () => {
      await renderAttendanceSheet(of(MEMBERS), { saveStatus: 'saved' });

      expect(screen.getByRole('status')).toHaveTextContent('Saved');
    });
  });

  describe('Failed save', () => {
    it('should show that the save failed', async () => {
      await renderAttendanceSheet(of(MEMBERS), { saveStatus: 'failed' });

      expect(screen.getByRole('status')).toHaveTextContent('Save failed, try again');
    });

    it('should not show a try again button after a successful save', async () => {
      await renderAttendanceSheet(of(MEMBERS), { saveStatus: 'saved' });

      expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
    });

    it('should ask the autosave to try again after try again', async () => {
      const user = userEvent.setup();
      const { retrySpy } = await renderAttendanceSheet(of(MEMBERS), { saveStatus: 'failed' });

      await user.click(screen.getByRole('button', { name: 'Try again' }));

      expect(retrySpy).toHaveBeenCalledOnce();
    });
  });

  describe('Meeting change', () => {
    it('should load the saved attendance of the new meeting date', async () => {
      const { fixture, getAttendanceSpy } = await renderAttendanceSheet(of(MEMBERS), {
        savedAttendance: of({ presentMemberIds: ['member-a'] }),
      });
      getAttendanceSpy.mockReturnValue(of({ presentMemberIds: ['member-b'] }));

      changeMeetingDate(fixture, FRIDAY_4_DECEMBER_2026);

      expect(getAttendanceSpy).toHaveBeenLastCalledWith(FRIDAY_4_DECEMBER_2026);
      expect(screen.getByText('Friday 4 December 2026')).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'Ada Example', pressed: false }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'Ben Example', pressed: true }),
      ).toBeInTheDocument();
    });

    it('should hide the statuses of the earlier meeting while the new attendance loads', async () => {
      const { fixture, getAttendanceSpy } = await renderAttendanceSheet(of(MEMBERS), {
        savedAttendance: of({ presentMemberIds: ['member-a'] }),
      });
      getAttendanceSpy.mockReturnValue(NEVER);

      changeMeetingDate(fixture, FRIDAY_4_DECEMBER_2026);

      expect(screen.getByText('Friday 4 December 2026')).toBeInTheDocument();
      expect(screen.getByRole('list')).toHaveAttribute('aria-busy', 'true');
      expect(screen.queryByRole('button', { pressed: true })).not.toBeInTheDocument();
      expect(screen.queryByText('Present')).not.toBeInTheDocument();
    });

    it('should give a tap of the new meeting to the autosave with the new meeting date', async () => {
      const user = userEvent.setup();
      const { fixture, saveLaterSpy } = await renderAttendanceSheet(of(MEMBERS));
      changeMeetingDate(fixture, FRIDAY_4_DECEMBER_2026);

      await user.click(screen.getByRole('button', { name: 'Ben Example' }));

      expect(saveLaterSpy).toHaveBeenCalledExactlyOnceWith(
        FRIDAY_4_DECEMBER_2026,
        new Set(['member-b']),
      );
    });

    it('should show the save status of the new meeting date', async () => {
      const { fixture, getSaveStatusSpy } = await renderAttendanceSheet(of(MEMBERS));

      changeMeetingDate(fixture, FRIDAY_4_DECEMBER_2026);

      expect(getSaveStatusSpy).toHaveBeenLastCalledWith(FRIDAY_4_DECEMBER_2026);
    });
  });
});

async function renderAttendanceSheet(
  members: Observable<Member[]>,
  {
    meetingDate = FRIDAY_11_DECEMBER_2026,
    savedAttendance = of(NO_SAVED_ATTENDANCE),
    saveStatus = 'idle',
  }: {
    meetingDate?: Date;
    savedAttendance?: Observable<Attendance>;
    saveStatus?: SaveStatus;
  } = {},
) {
  const fakeMemberApi: Pick<MemberApi, 'getMembers'> = { getMembers: () => members };
  const getAttendanceSpy = vi.fn<AttendanceApi['getAttendance']>(() => savedAttendance);
  const fakeAttendanceApi: Pick<AttendanceApi, 'getAttendance'> = {
    getAttendance: getAttendanceSpy,
  };
  const getSaveStatusSpy = vi.fn<AttendanceAutosave['getSaveStatus']>(() => saveStatus);
  const saveLaterSpy = vi.fn<AttendanceAutosave['saveLater']>();
  const retrySpy = vi.fn<AttendanceAutosave['retry']>();
  const fakeAutosave: Pick<AttendanceAutosave, 'getSaveStatus' | 'saveLater' | 'retry'> = {
    getSaveStatus: getSaveStatusSpy,
    saveLater: saveLaterSpy,
    retry: retrySpy,
  };
  const renderResult = await render(AttendanceSheet, {
    inputs: { meetingDate },
    providers: [
      provideRouter([]),
      { provide: MemberApi, useValue: fakeMemberApi },
      { provide: AttendanceApi, useValue: fakeAttendanceApi },
      { provide: NOW, useValue: () => TUESDAY_15_DECEMBER_2026 },
    ],
    componentProviders: [{ provide: AttendanceAutosave, useValue: fakeAutosave }],
  });
  return { ...renderResult, getAttendanceSpy, getSaveStatusSpy, saveLaterSpy, retrySpy };
}

function changeMeetingDate(fixture: ComponentFixture<AttendanceSheet>, meetingDate: Date) {
  fixture.componentRef.setInput('meetingDate', meetingDate);
  fixture.detectChanges();
}
