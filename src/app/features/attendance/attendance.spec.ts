import { render, screen } from '@testing-library/angular';
import { NEVER, type Observable, of, throwError } from 'rxjs';
import { Attendance } from './attendance';
import { MemberApi } from './member-api';
import { type Member } from './member';

const CUBS: Member[] = [
  { id: 'cub-a', name: 'Ada Example' },
  { id: 'cub-b', name: 'Ben Example' },
];

describe('Attendance', () => {
  it('should show the main heading', async () => {
    await renderAttendance(of(CUBS));

    expect(screen.getByRole('heading', { level: 1, name: 'Attendance' })).toBeInTheDocument();
  });

  it('should show a loading status while the cubs load', async () => {
    await renderAttendance(NEVER);

    expect(screen.getByRole('status', { name: 'Loading the cubs' })).toBeInTheDocument();
  });

  it('should show the name of each cub in a list', async () => {
    await renderAttendance(of(CUBS));

    const cubNames = screen.getAllByRole('listitem').map((listItem) => listItem.textContent.trim());

    expect(cubNames).toEqual(['Ada Example', 'Ben Example']);
  });

  it('should show an error message when the cubs do not load', async () => {
    await renderAttendance(throwError(() => new Error('Server error')));

    expect(screen.getByRole('alert')).toHaveTextContent('The cubs did not load.');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});

async function renderAttendance(members$: Observable<Member[]>) {
  const fakeMemberApi: Pick<MemberApi, 'getMembers'> = { getMembers: () => members$ };
  return render(Attendance, { providers: [{ provide: MemberApi, useValue: fakeMemberApi }] });
}
