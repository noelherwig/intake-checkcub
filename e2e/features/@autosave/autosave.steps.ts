import { type Page } from '@playwright/test';
import { type NetworkFixture } from '@msw/playwright';
import { http, HttpResponse } from 'msw';
import { type Attendance } from '../../../src/app/features/attendance/attendance';
import { type Member } from '../../../src/app/features/attendance/member';
import { expect, Given, Then, toAppUrl, When } from '../../fixtures';

const MEMBER_COUNT = 18;

/**
 * The API of one scenario. `PUT` replaces the attendance in memory and `GET` reads it, like the
 * real API. The network fixture keeps the handlers after a reload.
 */
interface ScenarioApi {
  attendance: Attendance;
  saveRequestCount: number;
}

Given('all members are absent', async ({ page, network }) => {
  await openAppWithApi(page, network, []);
  await expect(page.getByRole('list').getByRole('button', { pressed: false })).toHaveCount(
    MEMBER_COUNT,
  );
});

Given(
  'the leader marks {int} members as present',
  async ({ page, network }, memberCount: number) => {
    await openAppWithApi(page, network, []);
    await tapMembers(page, memberCount);
  },
);

Given('the app saved {int} members as present', async ({ page, network }, memberCount: number) => {
  const savedMemberIds = createMembers(memberCount).map((member) => member.id);
  await openAppWithApi(page, network, savedMemberIds);
  await expect(page.getByRole('list').getByRole('button', { pressed: true })).toHaveCount(
    memberCount,
  );
});

// The autosave waits for a pause. The next step waits for the result with a web-first assertion.
When('the leader stops tapping for a short time', () => undefined);

When('the leader taps {int} members quickly', async ({ page }, memberCount: number) => {
  await tapMembers(page, memberCount);
});

When('the leader reloads the page', async ({ page }) => {
  await page.reload();
});

Then('the status shows {string}', async ({ page }, saveStatus: string) => {
  await expect(page.getByRole('status')).toHaveText(saveStatus);
});

Then('the {int} members are present', async ({ page }, memberCount: number) => {
  for (const member of createMembers(memberCount)) {
    await expect(page.getByRole('button', { name: member.name, pressed: true })).toBeVisible();
  }

  await expect(page.getByRole('list').getByRole('button', { pressed: true })).toHaveCount(
    memberCount,
  );
});

Then('the app sends one save request', async ({ page }) => {
  await expect(page.getByRole('status')).toHaveText('Saved');
  expect(scenarioApis.get(page)?.saveRequestCount).toBe(1);
});

const scenarioApis = new WeakMap<Page, ScenarioApi>();

// The scenario owns its data. The same input gives the same members in each step.
function createMembers(memberCount: number): Member[] {
  return Array.from({ length: memberCount }, (_, index) => {
    const memberNumber = String(index + 1).padStart(2, '0');
    return { id: `member-${memberNumber}`, name: `Test Member ${memberNumber}` };
  });
}

async function openAppWithApi(page: Page, network: NetworkFixture, savedMemberIds: string[]) {
  const scenarioApi: ScenarioApi = {
    attendance: { presentMemberIds: savedMemberIds },
    saveRequestCount: 0,
  };
  scenarioApis.set(page, scenarioApi);
  network.use(
    http.get('*/api/members', () => HttpResponse.json(createMembers(MEMBER_COUNT))),
    http.get('*/api/attendance/:date', () => HttpResponse.json(scenarioApi.attendance)),
    http.put('*/api/attendance/:date', async ({ request }) => {
      scenarioApi.saveRequestCount += 1;
      scenarioApi.attendance = (await request.json()) as Attendance;
      return new HttpResponse(null, { status: 204 });
    }),
  );
  await page.goto(toAppUrl('/'));
}

async function tapMembers(page: Page, memberCount: number) {
  for (const member of createMembers(memberCount)) {
    await page.getByRole('button', { name: member.name }).click();
  }
}
