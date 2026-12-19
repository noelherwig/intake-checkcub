import { type Page } from '@playwright/test';
import { type NetworkFixture } from '@msw/playwright';
import { http, HttpResponse } from 'msw';
import { type Attendance } from '../../../src/app/features/attendance/attendance';
import { type Member } from '../../../src/app/features/attendance/member';
import { expect, Given, Then, toAppUrl, When } from '../../fixtures';

const CUB_COUNT = 18;

/**
 * The API of one scenario. `PUT` replaces the attendance in memory and `GET` reads it, like the
 * real API. The network fixture keeps the handlers after a reload.
 */
interface ScenarioApi {
  attendance: Attendance;
  saveRequestCount: number;
}

Given('all cubs are absent', async ({ page, network }) => {
  await openAppWithApi(page, network, []);
  await expect(page.getByRole('list').getByRole('button', { pressed: false })).toHaveCount(
    CUB_COUNT,
  );
});

Given('the leader marks {int} cubs as present', async ({ page, network }, cubCount: number) => {
  await openAppWithApi(page, network, []);
  await tapCubs(page, cubCount);
});

Given('the app saved {int} cubs as present', async ({ page, network }, cubCount: number) => {
  const savedCubIds = createCubs(cubCount).map((cub) => cub.id);
  await openAppWithApi(page, network, savedCubIds);
  await expect(page.getByRole('list').getByRole('button', { pressed: true })).toHaveCount(cubCount);
});

// The autosave waits for a pause. The next step waits for the result with a web-first assertion.
When('the leader stops tapping for a short time', () => undefined);

When('the leader taps {int} cubs quickly', async ({ page }, cubCount: number) => {
  await tapCubs(page, cubCount);
});

When('the leader reloads the page', async ({ page }) => {
  await page.reload();
});

Then('the status shows {string}', async ({ page }, saveStatus: string) => {
  await expect(page.getByRole('status')).toHaveText(saveStatus);
});

Then('the {int} cubs are present', async ({ page }, cubCount: number) => {
  for (const cub of createCubs(cubCount)) {
    await expect(page.getByRole('button', { name: cub.name, pressed: true })).toBeVisible();
  }

  await expect(page.getByRole('list').getByRole('button', { pressed: true })).toHaveCount(cubCount);
});

Then('the app sends one save request', async ({ page }) => {
  await expect(page.getByRole('status')).toHaveText('Saved');
  expect(scenarioApis.get(page)?.saveRequestCount).toBe(1);
});

const scenarioApis = new WeakMap<Page, ScenarioApi>();

// The scenario owns its data. The same input gives the same cubs in each step.
function createCubs(cubCount: number): Member[] {
  return Array.from({ length: cubCount }, (_, index) => {
    const cubNumber = String(index + 1).padStart(2, '0');
    return { id: `cub-${cubNumber}`, name: `Test Cub ${cubNumber}` };
  });
}

async function openAppWithApi(page: Page, network: NetworkFixture, savedCubIds: string[]) {
  const scenarioApi: ScenarioApi = {
    attendance: { presentMemberIds: savedCubIds },
    saveRequestCount: 0,
  };
  scenarioApis.set(page, scenarioApi);
  network.use(
    http.get('*/api/members', () => HttpResponse.json(createCubs(CUB_COUNT))),
    http.get('*/api/attendance/:date', () => HttpResponse.json(scenarioApi.attendance)),
    http.put('*/api/attendance/:date', async ({ request }) => {
      scenarioApi.saveRequestCount += 1;
      scenarioApi.attendance = (await request.json()) as Attendance;
      return new HttpResponse(null, { status: 204 });
    }),
  );
  await page.goto(toAppUrl('/'));
}

async function tapCubs(page: Page, cubCount: number) {
  for (const cub of createCubs(cubCount)) {
    await page.getByRole('button', { name: cub.name }).click();
  }
}
