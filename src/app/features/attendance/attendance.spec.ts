import { NOW } from '@core/clock/clock-tokens';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { NEVER, type Observable, of, throwError } from 'rxjs';
import { Attendance } from './attendance';
import { MemberApi } from './member-api';
import { type Member } from './member';

const CUBS: Member[] = [
  { id: 'cub-a', name: 'Ada Example' },
  { id: 'cub-b', name: 'Ben Example' },
];

const TUESDAY_15_DECEMBER_2026 = new Date(2026, 11, 15, 19, 30);

describe('Attendance', () => {
  it('should show the main heading', async () => {
    await renderAttendance(of(CUBS));

    expect(screen.getByRole('heading', { level: 1, name: 'Attendance' })).toBeInTheDocument();
  });

  it('should show the date of the latest Friday', async () => {
    await renderAttendance(of(CUBS));

    expect(screen.getByText('Friday 11 December 2026')).toBeInTheDocument();
  });

  it('should show the date of the latest Friday while the cubs load', async () => {
    await renderAttendance(NEVER);

    expect(screen.getByText('Friday 11 December 2026')).toBeInTheDocument();
  });

  it('should show a loading status while the cubs load', async () => {
    await renderAttendance(NEVER);

    expect(screen.getByRole('status', { name: 'Loading the cubs' })).toBeInTheDocument();
  });

  it('should show a button with the name of each cub in a list', async () => {
    await renderAttendance(of(CUBS));

    const cubButtons = within(screen.getByRole('list')).getAllByRole('button');

    expect(cubButtons).toHaveLength(2);
    expect(cubButtons[0]).toHaveAccessibleName('Ada Example');
    expect(cubButtons[1]).toHaveAccessibleName('Ben Example');
  });

  it('should show each cub as absent at the start', async () => {
    await renderAttendance(of(CUBS));

    expect(screen.getByRole('button', { name: 'Ada Example', pressed: false })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ben Example', pressed: false })).toBeInTheDocument();
  });

  it('should show that no cub is present at the start', async () => {
    await renderAttendance(of(CUBS));

    expect(screen.getByText('0 of 2 present')).toBeInTheDocument();
  });

  it('should mark a cub as present after a tap', async () => {
    const user = userEvent.setup();
    await renderAttendance(of(CUBS));

    await user.click(screen.getByRole('button', { name: 'Ada Example' }));

    expect(screen.getByRole('button', { name: 'Ada Example', pressed: true })).toBeInTheDocument();
    expect(screen.getByText('1 of 2 present')).toBeInTheDocument();
  });

  it('should mark a present cub as absent after a second tap', async () => {
    const user = userEvent.setup();
    await renderAttendance(of(CUBS));
    await user.click(screen.getByRole('button', { name: 'Ada Example' }));

    await user.click(screen.getByRole('button', { name: 'Ada Example' }));

    expect(screen.getByRole('button', { name: 'Ada Example', pressed: false })).toBeInTheDocument();
    expect(screen.getByText('0 of 2 present')).toBeInTheDocument();
  });

  it('should show an error message when the cubs do not load', async () => {
    await renderAttendance(throwError(() => new Error('Server error')));

    expect(screen.getByRole('alert')).toHaveTextContent('The cubs did not load.');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByText(/present$/)).not.toBeInTheDocument();
  });
});

async function renderAttendance(members$: Observable<Member[]>) {
  const fakeMemberApi: Pick<MemberApi, 'getMembers'> = { getMembers: () => members$ };
  return render(Attendance, {
    providers: [
      { provide: MemberApi, useValue: fakeMemberApi },
      { provide: NOW, useValue: () => TUESDAY_15_DECEMBER_2026 },
    ],
  });
}
