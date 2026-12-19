import AxeBuilder from '@axe-core/playwright';
import { defineNetworkFixture, type NetworkFixture } from '@msw/playwright';
import { expect, type Page } from '@playwright/test';
import { createBdd, test as base } from 'playwright-bdd';

interface Fixtures {
  /**
   * Runs an axe scan on the current page after the CSS transitions end. It fails on serious or
   * critical violations.
   */
  expectAccessible: (page?: Page) => Promise<void>;
  /**
   * Controls the API responses of the scenario. It starts without handlers. Each step adds its
   * own handlers and data with `network.use()`. Requests without a handler go to the server.
   */
  network: NetworkFixture;
}

export const test = base.extend<Fixtures>({
  network: [
    async ({ context }, use) => {
      const network = defineNetworkFixture({ context, handlers: [], onUnhandledFrame: 'bypass' });
      await network.enable();
      await use(network);
      await network.disable();
    },
    { auto: true },
  ],
  expectAccessible: async ({ page }, use) => {
    await use(async (target = page) => {
      // A CSS transition, for example after a theme change, gives colors between the two themes.
      // The scan waits until each transition ends, so axe checks the final colors. An endless
      // animation, for example the pulse of a skeleton, does not end, so the scan ignores it.
      await target.waitForFunction(() =>
        document
          .getAnimations()
          .every(
            (animation) =>
              animation.playState !== 'running' ||
              animation.effect?.getTiming().iterations === Infinity,
          ),
      );
      const axeResults = await new AxeBuilder({ page: target })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const blockingViolations = axeResults.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );
      expect(
        blockingViolations.map(({ id, help, nodes }) => ({
          id,
          help,
          targets: nodes.map((node) => node.target),
        })),
      ).toEqual([]);
    });
  },
});

/**
 * Converts an app route to a URL relative to the base URL. The app runs under a base path, so
 * "/does-not-exist" becomes "./does-not-exist".
 *
 * @param appRoute The route in the app, for example "/" or "/does-not-exist".
 * @returns The URL for `page.goto()` and `toHaveURL()`.
 */
export function toAppUrl(appRoute: string): string {
  return `.${appRoute}`;
}

/** Step functions that use the fixtures above. Import them in each `*.steps.ts` file. */
export const { Given, When, Then } = createBdd(test);

export { expect };
