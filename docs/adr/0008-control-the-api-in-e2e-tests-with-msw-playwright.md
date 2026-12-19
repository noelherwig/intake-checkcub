---
status: accepted
date: 2026-12-18
decision-makers: Noël Herwig
---

# Control the API in e2e tests with msw-playwright

## Context and Problem Statement

The e2e scenarios need their own API responses, for example an error for the member list. The
production build starts the MSW service worker. The service worker answers the requests before
Playwright sees them, so `page.route()` cannot change the responses.

## Decision Drivers

- Each scenario sets its own API data (ADR-0007).
- The app must not contain a switch that only tests use.
- A new dependency needs an ADR (see CONTRIBUTING).

## Considered Options

- Put the MSW worker on `window` and call it with `page.evaluate()`
- A URL parameter that selects a mock scenario
- `@msw/playwright`

## Decision Outcome

Chosen option: "`@msw/playwright`", because the steps then use the normal MSW API, and the app
needs no test code.

- `e2e/fixtures.ts` has an automatic `network` fixture without default handlers.
- Each step adds its handlers with `network.use()`.
- `playwright.config.ts` sets `serviceWorkers: 'block'`. The fixture then routes the requests with
  `page.route()`.
- Each browser also has a smoke project, for example `chromium-smoke`. It sets
  `serviceWorkers: 'allow'` and runs only the scenarios with the tag `@smoke`. The mock API of
  the build then answers the requests. A smoke scenario checks that data shows. It does not check
  the data of the mock API (ADR-0007).
- A request without a handler goes to the server. The server gives a 404 for an unknown API path.

### Consequences

- Good, because the steps read like MSW handlers in the other test layers.
- Good, because the production build contains no test switch.
- Good, because the `@smoke` scenarios test the registration of the service worker under the base
  path.
- Bad, because the normal scenarios do not test the service worker. Only the few `@smoke`
  scenarios do.
- Bad, because `@msw/playwright` is a new development dependency. Its version is below 1.0.

## Pros and Cons of the Options

### Put the MSW worker on `window`

- Good, because it needs no new dependency.
- Bad, because the app exposes test code on `window`.
- Bad, because handlers must be built inside the browser, as strings or functions in
  `page.evaluate()`.

### A URL parameter that selects a mock scenario

- Good, because it is simple.
- Bad, because each user of the Pages site can use the test switch.
- Bad, because the scenarios live in the mock API, not in the test.

### `@msw/playwright`

- Good, because it is the official MSW binding for Playwright.
- Bad, because it blocks service workers in e2e.
