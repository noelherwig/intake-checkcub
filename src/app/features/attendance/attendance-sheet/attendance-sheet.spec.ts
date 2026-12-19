import { NOW } from '@core/clock/clock-tokens';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { NEVER, type Observable, of, Subject, throwError } from 'rxjs';
import { AttendanceSheet } from './attendance-sheet';
import { AttendanceApi } from '../attendance-api';
import { type Attendance } from '../attendance';
import { AUTOSAVE_DELAY_MS } from '../autosave-delay';
import { MemberApi } from '../member-api';
import { type Member } from '../member';

const CUBS: Member[] = [
  { id: 'cub-a', name: 'Ada Example' },
  { id: 'cub-b', name: 'Ben Example' },
];

const TUESDAY_15_DECEMBER_2026 = new Date(2026, 11, 15, 19, 30);

const FRIDAY_11_DECEMBER_2026 = new Date(2026, 11, 11);

const NO_SAVED_ATTENDANCE: Attendance = { presentMemberIds: [] };

describe('AttendanceSheet', () => {
  it('should show the date of the latest Friday', async () => {
    await renderAttendanceSheet(of(CUBS));

    expect(screen.getByText('Friday 11 December 2026')).toBeInTheDocument();
  });

  it('should show the date of the latest Friday while the cubs load', async () => {
    await renderAttendanceSheet(NEVER);

    expect(screen.getByText('Friday 11 December 2026')).toBeInTheDocument();
  });

  it('should show a loading status while the cubs load', async () => {
    await renderAttendanceSheet(NEVER);

    expect(screen.getByRole('status', { name: 'Loading the cubs' })).toBeInTheDocument();
  });

  it('should show a button with the name of each cub in a list', async () => {
    await renderAttendanceSheet(of(CUBS));

    const cubButtons = within(screen.getByRole('list')).getAllByRole('button');

    expect(cubButtons).toHaveLength(2);
    expect(cubButtons[0]).toHaveAccessibleName('Ada Example');
    expect(cubButtons[1]).toHaveAccessibleName('Ben Example');
  });

  it('should show each cub as absent at the start', async () => {
    await renderAttendanceSheet(of(CUBS));

    expect(screen.getByRole('button', { name: 'Ada Example', pressed: false })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ben Example', pressed: false })).toBeInTheDocument();
  });

  it('should show that no cub is present at the start', async () => {
    await renderAttendanceSheet(of(CUBS));

    expect(screen.getByText('0 of 2 present')).toBeInTheDocument();
  });

  it('should mark a cub as present after a tap', async () => {
    const user = userEvent.setup();
    await renderAttendanceSheet(of(CUBS));

    await user.click(screen.getByRole('button', { name: 'Ada Example' }));

    expect(screen.getByRole('button', { name: 'Ada Example', pressed: true })).toBeInTheDocument();
    expect(screen.getByText('1 of 2 present')).toBeInTheDocument();
  });

  it('should mark a present cub as absent after a second tap', async () => {
    const user = userEvent.setup();
    await renderAttendanceSheet(of(CUBS));
    await user.click(screen.getByRole('button', { name: 'Ada Example' }));

    await user.click(screen.getByRole('button', { name: 'Ada Example' }));

    expect(screen.getByRole('button', { name: 'Ada Example', pressed: false })).toBeInTheDocument();
    expect(screen.getByText('0 of 2 present')).toBeInTheDocument();
  });

  it('should show an error message when the cubs do not load', async () => {
    await renderAttendanceSheet(throwError(() => new Error('Server error')));

    expect(screen.getByRole('alert')).toHaveTextContent('The cubs did not load.');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByText(/present$/)).not.toBeInTheDocument();
  });

  it('should show an error message when the saved attendance does not load', async () => {
    await renderAttendanceSheet(of(CUBS), {
      savedAttendance$: throwError(() => new Error('Server error')),
    });

    expect(screen.getByRole('alert')).toHaveTextContent('The attendance did not load.');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('should show a loading status while the saved attendance loads', async () => {
    await renderAttendanceSheet(of(CUBS), { savedAttendance$: NEVER });

    expect(screen.getByRole('status', { name: 'Loading the cubs' })).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('should show the saved present cubs as present', async () => {
    await renderAttendanceSheet(of(CUBS), {
      savedAttendance$: of({ presentMemberIds: ['cub-b'] }),
    });

    expect(screen.getByRole('button', { name: 'Ada Example', pressed: false })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ben Example', pressed: true })).toBeInTheDocument();
    expect(screen.getByText('1 of 2 present')).toBeInTheDocument();
  });

  describe('autosave', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('should not show a save status before the first tap', async () => {
      await renderAttendanceSheet(of(CUBS));

      expect(screen.queryByText('Saved')).not.toBeInTheDocument();
      expect(screen.queryByText('Saving…')).not.toBeInTheDocument();
    });

    it('should not save the attendance before the pause ends', async () => {
      const user = setUpUserWithFakeTimers();
      const { saveAttendanceSpy } = await renderAttendanceSheet(of(CUBS));

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await vi.advanceTimersByTimeAsync(AUTOSAVE_DELAY_MS - 1);

      expect(saveAttendanceSpy).not.toHaveBeenCalled();
    });

    it('should save the full attendance after the pause', async () => {
      const user = setUpUserWithFakeTimers();
      const { fixture, saveAttendanceSpy } = await renderAttendanceSheet(of(CUBS), {
        savedAttendance$: of({ presentMemberIds: ['cub-b'] }),
      });

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);

      expect(saveAttendanceSpy).toHaveBeenCalledExactlyOnceWith(FRIDAY_11_DECEMBER_2026, {
        presentMemberIds: ['cub-b', 'cub-a'],
      });
    });

    it('should save one time after fast taps', async () => {
      const user = setUpUserWithFakeTimers();
      const { fixture, saveAttendanceSpy } = await renderAttendanceSheet(of(CUBS));

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await user.click(screen.getByRole('button', { name: 'Ben Example' }));
      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);

      expect(saveAttendanceSpy).toHaveBeenCalledExactlyOnceWith(FRIDAY_11_DECEMBER_2026, {
        presentMemberIds: ['cub-b'],
      });
    });

    it('should show that the app saves the attendance while the save runs', async () => {
      const user = setUpUserWithFakeTimers();
      const { fixture } = await renderAttendanceSheet(of(CUBS), { saveResult$: NEVER });

      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);

      expect(screen.getByText('Saving…')).toBeInTheDocument();
    });

    it('should show that the attendance is saved after the save', async () => {
      const user = setUpUserWithFakeTimers();
      const saveResult$ = new Subject<null>();
      const { fixture } = await renderAttendanceSheet(of(CUBS), { saveResult$ });
      await user.click(screen.getByRole('button', { name: 'Ada Example' }));
      await waitForAutosave(fixture);

      saveResult$.next(null);
      saveResult$.complete();
      fixture.detectChanges();

      expect(screen.getByText('Saved')).toBeInTheDocument();
      expect(screen.queryByText('Saving…')).not.toBeInTheDocument();
    });
  });
});

async function renderAttendanceSheet(
  members$: Observable<Member[]>,
  {
    savedAttendance$ = of(NO_SAVED_ATTENDANCE),
    saveResult$ = of(null),
  }: { savedAttendance$?: Observable<Attendance>; saveResult$?: Observable<null> } = {},
) {
  const fakeMemberApi: Pick<MemberApi, 'getMembers'> = { getMembers: () => members$ };
  const saveAttendanceSpy = vi.fn<AttendanceApi['saveAttendance']>(() => saveResult$);
  const fakeAttendanceApi: Pick<AttendanceApi, 'getAttendance' | 'saveAttendance'> = {
    getAttendance: () => savedAttendance$,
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
  await vi.advanceTimersByTimeAsync(AUTOSAVE_DELAY_MS);
  fixture.detectChanges();
}
