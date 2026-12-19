import { type Page } from '@playwright/test';
import { type NetworkFixture } from '@msw/playwright';
import { http, HttpResponse } from 'msw';
import { type Member } from '../../../src/app/features/attendance/member';
import { expect, Given, Then, toAppUrl, When } from '../../fixtures';

const MEMBER_COUNT = 18;
/** The member that the scenarios tap. It is the first member of `createMembers()`. */
const TAPPED_MEMBER_NAME = 'Test Member 01';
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

Given('the API has {int} members', ({ network }, memberCount: number) => {
  useMembers(network, memberCount);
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

Given('all members are absent', async ({ page, network }) => {
  await openAppWithMembers(page, network);
  await expect(page.getByRole('list').getByRole('button', { pressed: false })).toHaveCount(
    MEMBER_COUNT,
  );
});

Given('a member is present', async ({ page, network }) => {
  await openAppWithMembers(page, network);
  await page.getByRole('button', { name: TAPPED_MEMBER_NAME }).click();
  await expect(page.getByRole('button', { name: TAPPED_MEMBER_NAME, pressed: true })).toBeVisible();
});

When('the leader opens the app', async ({ page }) => {
  await page.goto(toAppUrl('/'));
});

When('the leader taps a/the member', async ({ page }) => {
  await page.getByRole('button', { name: TAPPED_MEMBER_NAME }).click();
});

Then('the leader sees the names of the {int} members', async ({ page }, memberCount: number) => {
  const memberNames = createMembers(memberCount).map((member) => member.name);
  const memberButtons = page.getByRole('list').getByRole('button');
  await expect(memberButtons).toHaveCount(memberCount);

  for (const [index, memberName] of memberNames.entries()) {
    await expect(memberButtons.nth(index)).toHaveAccessibleName(memberName);
  }
});

Then('the leader sees an error message', async ({ page }) => {
  await expect(page.getByRole('alert')).toContainText('The members did not load.');
});

// The mock API owns this data (ADR-0007). The step checks only that a list shows.
Then('the leader sees a list of members', async ({ page }) => {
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

Then('the member is {word}', async ({ page }, status: string) => {
  if (status !== 'present' && status !== 'absent') {
    throw new Error(`Unknown status "${status}", use "present" or "absent"`);
  }

  const isPresent = status === 'present';
  await expect(
    page.getByRole('button', { name: TAPPED_MEMBER_NAME, pressed: isPresent }),
  ).toBeVisible();
});

Then('the summary shows {string}', async ({ page }, attendanceSummary: string) => {
  await expect(page.getByText(attendanceSummary, { exact: true })).toBeVisible();
});

// The scenario owns its data. The same input gives the same members in each step.
function createMembers(memberCount: number): Member[] {
  return Array.from({ length: memberCount }, (_, index) => {
    const memberNumber = String(index + 1).padStart(2, '0');
    return { id: `member-${memberNumber}`, name: `Test Member ${memberNumber}` };
  });
}

// The members start without saved attendance. The autosave scenarios in @autosave test the save.
function useMembers(network: NetworkFixture, memberCount: number) {
  const members = createMembers(memberCount);
  network.use(
    http.get('*/api/members', () => HttpResponse.json(members)),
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

async function openAppWithMembers(page: Page, network: NetworkFixture) {
  useMembers(network, MEMBER_COUNT);
  await page.goto(toAppUrl('/'));
}
