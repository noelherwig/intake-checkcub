import { type Page } from '@playwright/test';
import { type NetworkFixture } from '@msw/playwright';
import { http, HttpResponse } from 'msw';
import { type Member } from '../../../src/app/features/attendance/member';
import { expect, Given, Then, toAppUrl, When } from '../../fixtures';

const CUB_COUNT = 18;
/** The cub that the scenarios tap. It is the first cub of `createCubs()`. */
const TAPPED_CUB_NAME = 'Test Cub 01';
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

Given('the API has {int} cubs', ({ network }, cubCount: number) => {
  useCubs(network, cubCount);
});

Given('the API returns an error for the members', ({ network }) => {
  network.use(http.get('*/api/members', () => new HttpResponse(null, { status: 500 })));
});

// The @smoke projects allow service workers, so the mock API of the build answers the requests.
// The guard stops a false pass in a project that blocks service workers.
Given('the app uses the mock API of the build', ({ $testInfo }) => {
  expect($testInfo.project.use.serviceWorkers).toBe('allow');
});

// The step fixes the clock of the browser before the app starts. The weekday in the step text
// must match the date, so a typo in the scenario fails.
Given(
  'today is {word} {int} {word} {int}',
  async ({ page }, weekdayName: string, day: number, monthName: string, year: number) => {
    const today = toNoon(day, monthName, year);
    expect(today.toLocaleDateString('en-GB', { weekday: 'long' })).toBe(weekdayName);
    await page.clock.setFixedTime(today);
  },
);

Given('all cubs are absent', async ({ page, network }) => {
  await openAppWithCubs(page, network);
  await expect(page.getByRole('list').getByRole('button', { pressed: false })).toHaveCount(
    CUB_COUNT,
  );
});

Given('a cub is present', async ({ page, network }) => {
  await openAppWithCubs(page, network);
  await page.getByRole('button', { name: TAPPED_CUB_NAME }).click();
  await expect(page.getByRole('button', { name: TAPPED_CUB_NAME, pressed: true })).toBeVisible();
});

When('the leader opens the app', async ({ page }) => {
  await page.goto(toAppUrl('/'));
});

When('the leader taps a/the cub', async ({ page }) => {
  await page.getByRole('button', { name: TAPPED_CUB_NAME }).click();
});

Then('the leader sees the names of the {int} cubs', async ({ page }, cubCount: number) => {
  const cubNames = createCubs(cubCount).map((cub) => cub.name);
  const cubButtons = page.getByRole('list').getByRole('button');
  await expect(cubButtons).toHaveCount(cubCount);

  for (const [index, cubName] of cubNames.entries()) {
    await expect(cubButtons.nth(index)).toHaveAccessibleName(cubName);
  }
});

Then('the leader sees an error message', async ({ page }) => {
  await expect(page.getByRole('alert')).toContainText('The cubs did not load.');
});

// The mock API owns this data (ADR-0007). The step checks only that a list shows.
Then('the leader sees a list of cubs', async ({ page }) => {
  await expect(page.getByRole('listitem').first()).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

Then(
  'the leader sees the attendance for {word} {int} {word} {int}',
  async ({ page }, weekdayName: string, day: number, monthName: string, year: number) => {
    const meetingDateText = `${weekdayName} ${day.toString()} ${monthName} ${year.toString()}`;
    await expect(page.getByText(meetingDateText, { exact: true })).toBeVisible();
  },
);

Then('the cub is {word}', async ({ page }, status: string) => {
  if (status !== 'present' && status !== 'absent') {
    throw new Error(`Unknown status "${status}", use "present" or "absent"`);
  }

  const isPresent = status === 'present';
  await expect(
    page.getByRole('button', { name: TAPPED_CUB_NAME, pressed: isPresent }),
  ).toBeVisible();
});

Then('the summary shows {string}', async ({ page }, attendanceSummary: string) => {
  await expect(page.getByText(attendanceSummary, { exact: true })).toBeVisible();
});

// The scenario owns its data. The same input gives the same cubs in each step.
function createCubs(cubCount: number): Member[] {
  return Array.from({ length: cubCount }, (_, index) => {
    const cubNumber = String(index + 1).padStart(2, '0');
    return { id: `cub-${cubNumber}`, name: `Test Cub ${cubNumber}` };
  });
}

// The cubs start without saved attendance. The autosave scenarios in @autosave test the save.
function useCubs(network: NetworkFixture, cubCount: number) {
  const cubs = createCubs(cubCount);
  network.use(
    http.get('*/api/members', () => HttpResponse.json(cubs)),
    http.get('*/api/attendance/:date', () => HttpResponse.json({ presentMemberIds: [] })),
    http.put('*/api/attendance/:date', () => new HttpResponse(null, { status: 204 })),
  );
}

// Noon keeps the date the same in each time zone of the test runner.
function toNoon(day: number, monthName: string, year: number): Date {
  const monthIndex = MONTH_NAMES.indexOf(monthName);

  if (monthIndex === -1) {
    throw new Error(`Unknown month "${monthName}", use an English month name such as "December"`);
  }

  return new Date(year, monthIndex, day, 12);
}

async function openAppWithCubs(page: Page, network: NetworkFixture) {
  useCubs(network, CUB_COUNT);
  await page.goto(toAppUrl('/'));
}
