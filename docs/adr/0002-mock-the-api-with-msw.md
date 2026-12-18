---
status: accepted
date: 2026-12-18
decision-makers: Noël Herwig
---

# Mock the API with MSW

## Context and Problem Statement

The app must save the attendance. A real backend with a database takes too much time for the
assignment. But the frontend must work like an app that talks to a real API. Then a backend can
replace the mock later, without changes to the app code.

## Decision Drivers

- The app must use real HTTP calls, with loading and error states.
- The app must run locally, and on GitHub Pages for the pull request previews.
- The unit, integration and e2e tests must use the same API behavior.
- A new dependency needs an ADR (see CONTRIBUTING).

## Considered Options

- MSW (Mock Service Worker)
- json-server
- Browser storage without HTTP (localStorage or IndexedDB)
- A real Django backend

## Decision Outcome

Chosen option: "MSW", because it gives real HTTP calls without a server, and it works on GitHub
Pages and in all test layers.

The MSW handlers define the API contract. A future backend implements the same contract (see the
[roadmap](../roadmap.md)).

### Consequences

- Good, because the app code uses `HttpClient` as with a real API.
- Good, because the tests can simulate a slow or failed request.
- Good, because the pull request previews on GitHub Pages work.
- Bad, because the data stays in the browser. Two leaders on two devices do not share data.
- Bad, because MSW is a new dependency.

## Pros and Cons of the Options

### MSW (Mock Service Worker)

- Good, because the requests show in the network tab of the browser.
- Good, because Vitest and Playwright can use the same handlers.
- Bad, because the data is not shared between devices.

### json-server

- Good, because it is a real server with a JSON file on disk.
- Bad, because it does not work on GitHub Pages.
- Bad, because CI must start a separate process.

### Browser storage without HTTP

- Good, because it is the simplest option.
- Bad, because the app code does not look like an app with an API.
- Bad, because a backend later needs changes to the app code.

### A real Django backend

- Good, because the data is shared.
- Bad, because it takes too much time. Another intake assignment shows this.
