---
status: accepted
date: 2026-12-18
decision-makers: Noël Herwig
---

# Keep the mock API outside src and let each test own its data

## Context and Problem Statement

ADR-0002 chooses MSW as the stand-in for the backend. The running app needs the MSW handlers,
locally and on GitHub Pages. The tests also need API responses. Two questions follow: where does
the mock API live, and do the tests use the same handlers and data?

## Decision Drivers

- `src/` contains only the real app.
- The app code must not change when a real backend replaces the mock API.
- Tests must not depend on a shared fixture list or on shared state. Shared data makes tests
  fragile, for example when a later `PUT` stores attendance in memory.
- The mock API must work under each GitHub Pages path. Do not hardcode the base href.

## Considered Options

- A folder `src/mocks/` that `src/main.ts` imports
- A top-level folder that `src/main.ts` imports
- A top-level folder `mock-api/` with its own entry point

## Decision Outcome

Chosen option: "A top-level folder `mock-api/` with its own entry point", because `src/` then
does not know about the mock API at all.

| Topic        | Decision                                                                                                 |
| ------------ | -------------------------------------------------------------------------------------------------------- |
| Location     | `mock-api/`, next to `e2e/` and `scripts/`.                                                              |
| Entry point  | The `browser` option in `angular.json` is `mock-api/main.ts`.                                            |
| Start        | `mock-api/main.ts` starts the worker. Then it imports `src/main.ts`, which starts Angular.               |
| Failure      | Angular also starts when the worker fails or does not start in 5 seconds. The app shows its error state. |
| Base href    | The worker URL comes from `document.baseURI`. The handlers match `*/api/...`.                            |
| Dependencies | The mock API imports `src/main.ts`, and only types from the app (`import type`). ESLint checks this.     |
| Tests        | No test imports `mock-api/`. Each test defines its own handlers and data. ESLint checks this.            |
| Real backend | Set the `browser` option back to `src/main.ts`. Remove `mock-api/`. The app code stays the same.         |

The Angular style guide puts the bootstrap code in `src/main.ts`. That stays true. Only the build
entry point is different.

### Consequences

- Good, because `src/` contains only the real app.
- Good, because a real backend needs a change in `angular.json` only.
- Good, because each test shows its own data. A change in the mock data does not break a test.
- Bad, because the tests do not run the mock API handlers. The shared `Member` type, a manual
  check and the pull request preview cover them.
- Bad, because the build entry point differs from the Angular default.

## Pros and Cons of the Options

### A folder `src/mocks/` that `src/main.ts` imports

- Good, because it is the usual MSW setup.
- Bad, because `src/` then contains code that is not part of the real app.

### A top-level folder that `src/main.ts` imports

- Good, because the mock code is outside `src/`.
- Bad, because `src/main.ts` still knows about the mock API.

### A top-level folder `mock-api/` with its own entry point

- Good, because `src/` does not import the mock API.
- Bad, because the entry point outside `src/` needs a short explanation for new developers.
