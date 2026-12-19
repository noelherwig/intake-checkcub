import { http, HttpResponse } from 'msw';
import { type Member } from '../../../src/app/features/attendance/member';
import { expect, Given, Then, toAppUrl, When } from '../../fixtures';

Given('the API has {int} cubs', ({ network }, cubCount: number) => {
  const cubs = createCubs(cubCount);
  network.use(http.get('*/api/members', () => HttpResponse.json(cubs)));
});

Given('the API returns an error for the members', ({ network }) => {
  network.use(http.get('*/api/members', () => new HttpResponse(null, { status: 500 })));
});

// The @smoke projects allow service workers, so the mock API of the build answers the requests.
// The guard stops a false pass in a project that blocks service workers.
Given('the app uses the mock API of the build', ({ $testInfo }) => {
  expect($testInfo.project.use.serviceWorkers).toBe('allow');
});

When('the leader opens the app', async ({ page }) => {
  await page.goto(toAppUrl('/'));
});

Then('the leader sees the names of the {int} cubs', async ({ page }, cubCount: number) => {
  const cubNames = createCubs(cubCount).map((cub) => cub.name);
  await expect(page.getByRole('listitem')).toHaveText(cubNames);
});

Then('the leader sees an error message', async ({ page }) => {
  await expect(page.getByRole('alert')).toContainText('The cubs did not load.');
});

// The mock API owns this data (ADR-0007). The step checks only that a list shows.
Then('the leader sees a list of cubs', async ({ page }) => {
  await expect(page.getByRole('listitem').first()).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

// The scenario owns its data. The same input gives the same cubs in each step.
function createCubs(cubCount: number): Member[] {
  return Array.from({ length: cubCount }, (_, index) => {
    const cubNumber = String(index + 1).padStart(2, '0');
    return { id: `cub-${cubNumber}`, name: `Test Cub ${cubNumber}` };
  });
}
