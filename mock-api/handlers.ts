import { http, HttpResponse } from 'msw';
import type { Attendance } from '../src/app/features/attendance/attendance';
import { readAttendance, writeAttendance } from './attendance-store';
import { members } from './members';

/**
 * The request handlers of the mock API. They define the API contract. A real backend implements
 * the same contract later (ADR-0002). The "*" prefix matches each base path, for example
 * "/pages/" on GitHub Pages.
 *
 * - `GET api/members` sends the members in alphabetical order of their names.
 * - `GET api/attendance/{yyyy-MM-dd}` sends the saved attendance of that date. It sends an empty
 *   list when nothing is saved.
 * - `PUT api/attendance/{yyyy-MM-dd}` replaces the full attendance of that date (ADR-0003).
 */
export const handlers = [
  http.get('*/api/members', () => HttpResponse.json(members)),
  http.get<{ date: string }>('*/api/attendance/:date', ({ params }) =>
    HttpResponse.json(readAttendance(params.date)),
  ),
  http.put<{ date: string }, Attendance>('*/api/attendance/:date', async ({ params, request }) => {
    writeAttendance(params.date, await request.json());
    return new HttpResponse(null, { status: 204 });
  }),
];
