import { type Page } from '@playwright/test';
import { type NetworkFixture } from '@msw/playwright';
import { delay, http, HttpResponse } from 'msw';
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

/** The answer of the API to a save: a success, an error, or no answer while the scenario runs. */
type SaveResponse = 'success' | 'error' | 'slow';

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
Given('the API returns an error for the save', async ({ page, network }) => {
  await openAppWithApi(page, network, [], 'error');
});

Given('the API is slow', async ({ page, network }) => {
  await openAppWithApi(page, network, [], 'slow');
});

Given('the last save failed', async ({ page, network }) => {
  await openAppWithApi(page, network, [], 'error');
  await tapMembers(page, 1);
  await expect(page.getByRole('status')).toHaveText('Save failed, try again');
});

Given('the API works again', ({ page, network }) => {
  const scenarioApi = scenarioApis.get(page);

  if (scenarioApi) {
    network.use(createSaveHandler(scenarioApi, 'success'));
  }
});

When('the leader marks a member as present', async ({ page }) => {
  await tapMembers(page, 1);
});

When('the leader selects {string}', async ({ page }, buttonName: string) => {
  await page.getByRole('button', { name: buttonName }).click();
});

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

async function openAppWithApi(
  page: Page,
  network: NetworkFixture,
  savedMemberIds: string[],
  saveResponse: SaveResponse = 'success',
) {
  const scenarioApi: ScenarioApi = {
    attendance: { presentMemberIds: savedMemberIds },
    saveRequestCount: 0,
  };
  scenarioApis.set(page, scenarioApi);
  network.use(
    http.get('*/api/members', () => HttpResponse.json(createMembers(MEMBER_COUNT))),
    http.get('*/api/attendance/:date', () => HttpResponse.json(scenarioApi.attendance)),
    createSaveHandler(scenarioApi, saveResponse),
  );
  await page.goto(toAppUrl('/'));
}

function createSaveHandler(scenarioApi: ScenarioApi, saveResponse: SaveResponse) {
  return http.put('*/api/attendance/:date', async ({ request }) => {
    scenarioApi.saveRequestCount += 1;

    if (saveResponse === 'error') {
      return new HttpResponse(null, { status: 500 });
    }

    if (saveResponse === 'slow') {
      await delay('infinite');
    }

    scenarioApi.attendance = (await request.json()) as Attendance;
    return new HttpResponse(null, { status: 204 });
  });
}

async function tapMembers(page: Page, memberCount: number) {
  for (const member of createMembers(memberCount)) {
    await page.getByRole('button', { name: member.name }).click();
  }
}
