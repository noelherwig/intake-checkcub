# E2E rules (Playwright BDD and Gherkin)

Each e2e test is a Gherkin scenario. [playwright-bdd](https://vitalets.github.io/playwright-bdd)
runs the scenarios. Do not write plain Playwright specs.

`pnpm e2e` runs `bddgen` and then `playwright test`. `bddgen` writes the generated specs to
`.features-gen/`. Git ignores this folder.

## Layout

```
e2e/
├── fixtures.ts                 custom fixtures (expectAccessible) and Given, When, Then
└── features/
    ├── shared.steps.ts         steps that more than one feature uses
    └── @<area>/
        ├── <area>.feature
        └── <area>.steps.ts     optional: steps that only this feature uses
```

- Make one `@<area>` folder for each feature.
- playwright-bdd tags each scenario in the folder with `@<area>`. Run one area with
  `pnpm e2e --grep @<area>`.
- The step files in an `@<area>` folder apply only to the scenarios in that folder.
- Put a new step next to its feature. Move the step to `shared.steps.ts` when a second feature
  uses it.
- Do not import step files from a different `@` folder.
- Put custom fixtures only in `fixtures.ts`.
- Import `Given`, `When`, `Then` and `expect` from `fixtures.ts`. Do not import them from
  `@playwright/test` or `playwright-bdd`.
- Write function-style steps. Do not write decorator steps or class steps.
- Name the files `<area>.feature` and `<area>.steps.ts`.

## Features

- Write the Gherkin in English. Follow the
  [writing rules](../CONTRIBUTING.md#writing-rules).
- Write one behaviour in each scenario.
- Start each scenario with a `Given` that sets the start state, for example
  `Given I open the home page`.
- Write one case in each scenario. Do not use `Scenario Outline` or `Examples`.
- Write steps from the point of view of the user ("I choose the "Dark" theme"). Do not write steps
  about the DOM.
- Use an existing step before you add a new step. Look in `shared.steps.ts` and in the steps of
  the feature first.
- The Cucumber VS Code extension completes step text and shows undefined steps.
- End each scenario that opens a page or a new UI state with
  `Then the page has no accessibility violations`. This step runs axe. It fails on serious or
  critical WCAG 2.1 AA violations.
- Make each scenario independent. Do not share state between scenarios. Do not rely on the order.

## Smoke scenarios

A scenario with the tag `@smoke` runs against the mock API of the build, not against the
`network` fixture. The smoke projects in `playwright.config.ts` allow service workers. See
ADR-0008.

- Add `@smoke` only to a scenario that must prove the real mock API works.
- Do not call `network.use()` in a smoke scenario.
- Do not check the data of the mock API. Check that the data shows (ADR-0007).
- Keep the number of smoke scenarios small.

## Steps

- Find elements by role and accessible name: `page.getByRole('button', { name: 'Save' })`.
- Use `getByTestId` only when no accessible alternative exists.
- Do not use fixed waits (`waitForTimeout`). Use web-first assertions (`await expect(...)`).
- Set the color scheme with `page.emulateMedia({ colorScheme })`. Do not rely on the operating
  system.
- Use Cucumber expressions (`{string}`, `{word}`, `{int}`) for parameters. Give the parameters a
  type in the step function.
- Test user flows. Do not test details that unit or integration tests already cover.
- Chromium runs on your computer. Chromium, Firefox and WebKit run in CI.
