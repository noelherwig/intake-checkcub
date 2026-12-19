import { type Page } from '@playwright/test';
import { type NetworkFixture } from '@msw/playwright';
import { http, HttpResponse } from 'msw';
import { type Attendance } from '../../../src/app/features/attendance/attendance';
import { type Member } from '../../../src/app/features/attendance/member';
import { expect, Given, Then, toAppUrl, When } from '../../fixtures';

const MEMBERS: Member[] = [
  { id: 'member-01', name: 'Test Member 01' },
  { id: 'member-02', name: 'Test Member 02' },
  { id: 'member-03', name: 'Test Member 03' },
];

/** The saved attendance of each meeting date. A date without an entry has no saved attendance. */
const SAVED_ATTENDANCE_BY_DATE: Record<string, Attendance> = {
  '2026-12-04': { presentMemberIds: ['member-02'] },
};

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

// The step sets the date of the browser before the app starts. The time keeps running, because the
// autosave waits for a pause of real time. The weekday in the step text must match the date, so a
// typo in the scenario fails.
Given(
  'today is {word} {int} {word} {int}',
  async ({ page }, weekdayName: string, day: number, monthName: string, year: number) => {
    const today = toNoon(day, monthName, year);
    expect(today.toLocaleDateString('en-GB', { weekday: 'long' })).toBe(weekdayName);
    await page.clock.setSystemTime(today);
  },
);

// Today is Tuesday 15 December 2026, so the latest meeting is Friday 11 December 2026.
Given('the leader sees the latest meeting', async ({ page, network }) => {
  await openApp(page, network, '/');
  await expect(page.getByText('Friday 11 December 2026', { exact: true })).toBeVisible();
});

Given('the leader opens an earlier meeting', async ({ page, network }) => {
  await openApp(page, network, '/attendance/2026-12-04');
  await expect(page.getByText('Friday 4 December 2026', { exact: true })).toBeVisible();
});

When('the leader selects {string}', async ({ page }, linkName: string) => {
  await page.getByRole('link', { name: linkName }).click();
});

When('the leader marks a member as present', async ({ page }) => {
  await page.getByRole('button', { name: 'Test Member 01' }).click();
});

When(
  'the leader opens the link of {word} {int} {word} {int}',
  async ({ page, network }, _weekdayName: string, day: number, monthName: string, year: number) => {
    await openApp(page, network, `/attendance/${toDateText(toNoon(day, monthName, year))}`);
  },
);

Then('the leader sees the attendance of the meeting one week earlier', async ({ page }) => {
  await expect(page).toHaveURL(/\/attendance\/2026-12-04$/);
  await expect(page.getByText('Friday 4 December 2026', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Test Member 02', pressed: true })).toBeVisible();
});

Then(
  'the leader sees the attendance for {word} {int} {word} {int}',
  async ({ page }, weekdayName: string, day: number, monthName: string, year: number) => {
    const meetingDateText = `${weekdayName} ${day.toString()} ${monthName} ${year.toString()}`;
    await expect(page.getByText(meetingDateText, { exact: true })).toBeVisible();
    await expect(page.getByRole('list').getByRole('button')).toHaveCount(MEMBERS.length);
  },
);

Then('the status shows {string}', async ({ page }, saveStatus: string) => {
  await expect(page.getByRole('status')).toHaveText(saveStatus);
});

Then('the {string} link is disabled', async ({ page }, linkName: string) => {
  await expect(page.getByRole('link', { name: linkName })).toBeDisabled();
});

// The scenario owns its data. `PUT` answers with success, so the scenario can check the status.
async function openApp(page: Page, network: NetworkFixture, appRoute: string) {
  network.use(
    http.get('*/api/members', () => HttpResponse.json(MEMBERS)),
    http.get<{ date: string }>('*/api/attendance/:date', ({ params }) =>
      HttpResponse.json(SAVED_ATTENDANCE_BY_DATE[params.date] ?? { presentMemberIds: [] }),
    ),
    http.put('*/api/attendance/:date', () => new HttpResponse(null, { status: 204 })),
  );
  await page.goto(toAppUrl(appRoute));
}

// Noon keeps the date the same in each time zone of the test runner.
function toNoon(day: number, monthName: string, year: number): Date {
  const monthIndex = MONTH_NAMES.indexOf(monthName);

  if (monthIndex === -1) {
    throw new Error(`Unknown month "${monthName}", use an English month name such as "December"`);
  }

  return new Date(year, monthIndex, day, 12);
}

function toDateText(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear().toString()}-${month}-${day}`;
}
