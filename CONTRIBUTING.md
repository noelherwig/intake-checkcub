# Contributing

This file contains all the rules for code, tests and text in this project. The structure of the
app is in [docs/architecture.md](docs/architecture.md). The e2e rules are in
[e2e/CLAUDE.md](e2e/CLAUDE.md).

## Contents

- [Planning](#planning)
- [Workflow](#workflow)
- [Work with Claude Code](#work-with-claude-code)
- [Commits and pull requests](#commits-and-pull-requests)
- [Definition of done](#definition-of-done)
- [Files in `src/app`](#files-in-srcapp)
- [Components](#components)
- [Angular](#angular)
- [Spartan and styling](#spartan-and-styling)
- [Names](#names)
- [Empty line after blocks](#empty-line-after-blocks)
- [JSDoc](#jsdoc)
- [Prohibited code](#prohibited-code)
- [Tests](#tests)
- [Find elements](#find-elements)
- [Test layout](#test-layout)
- [Coverage](#coverage)
- [Writing rules](#writing-rules)
- [Decisions, proposals and dependencies](#decisions-proposals-and-dependencies)

## Planning

Plan the work in vertical slices. See
[ADR-0006](docs/adr/0006-plan-the-work-in-vertical-slices-with-a-human-review-of-each-change.md).

- Make one GitHub milestone for each version.
- Make one issue for each slice. A slice is a thin change through all layers.
- Make sure that the app works after the merge of each slice.
- Write the acceptance criteria in Gherkin in the issue.
- Use the acceptance criteria as the `.feature` file of the slice.
- When the time runs out, stop after a slice. Add the remaining work to `docs/roadmap.md`.

## Workflow

1. Select the next issue in the milestone.
2. Make a branch from `main`.
3. Write the test first. Then write the code.
4. Commit with a Conventional Commits message.
5. Open a pull request. Write `Closes #<issue>` in the description.
6. Make sure that CI passes.
7. Read the full diff. Run the app one time.
8. Merge the pull request.

Do not push directly to `main`. Do not use `--no-verify` to skip the Git hooks.

## Work with Claude Code

Claude Code writes most of the code. A human owns each decision.

| Step   | Who         | Action                                                                    |
| ------ | ----------- | ------------------------------------------------------------------------- |
| Decide | Human       | Select the issue. Answer the open questions. Write an ADR for a decision. |
| Plan   | Claude Code | Make a plan in plan mode: the files, the tests and the edge cases.        |
| Check  | Human       | Correct the plan before Claude Code writes code.                          |
| Build  | Claude Code | Write the failing tests first. Then write the code until all checks pass. |
| Review | Human       | Read the full diff. Run the app. Ask Claude Code about each unclear line. |
| Ship   | Claude Code | Commit, push and open the pull request.                                   |
| Merge  | Human       | Merge the pull request. Claude Code does not merge.                       |

- Do not merge code that you cannot explain. The only exception is the code in `libs/ui`
  (ADR-0009).
- `.claude/settings.json` blocks the merge commands of the GitHub CLI for Claude Code.
- Turn a repeated mistake into a lint rule, a CI check or a rule in this file.

## Commits and pull requests

- Use [Conventional Commits](https://www.conventionalcommits.org) for each commit message:
  `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:` or `ci:`. commitlint checks this.
- Use Conventional Commits for each pull request title. A CI workflow checks this.
- GitHub squash-merges each pull request. The title becomes the commit on `main`.
- release-please uses these commits for the next version and the changelog.
- Fill in the pull request template.
- Each pull request has tests.

## Definition of done

A change is done when all these conditions are true:

- `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage` and `pnpm e2e` pass.
- The coverage report shows 100% coverage.
- axe finds no accessibility violations.
- The text follows the [writing rules](#writing-rules).
- An ADR records each architectural decision.

## Files in `src/app`

| Code                                | Location                                       |
| ----------------------------------- | ---------------------------------------------- |
| A function that other files use     | Its own file: `is-late.ts` exports `isLate`    |
| A function that only one file uses  | Private in that file                           |
| A type that belongs to one function | The file of that function                      |
| A type that several files share     | A type file: `theme-preference.ts`             |
| A shared constant                   | `<noun>.ts`                                    |
| A component                         | Its own folder: `shell/shell.ts`               |
| A service or a directive            | Its own file. It is not a plain function file. |

- A plain function file exports one function. The function name is the file name in camelCase.
- Each function file has its own spec file.
- A type file has the name of its type: `theme-preference.ts` exports `ThemePreference`.
- A type file with related types has the name of their common topic: `member.ts`.
- A type file exports only types. Do not use a type suffix such as `.types.ts`.
- Do not write barrel files (`index.ts`, `export … from`).

The local ESLint rule `local/one-function-per-file` checks the function files, the spec files and
the barrel files. The coverage check finds a type file from its content, not from its name. Review
checks the names of the type files, and if a function or a type is shared.

## Components

Each component has its own folder with the same name. The folder contains the class, a separate
template file and a unit spec file:

```
core/shell/
├── shell.ts
├── shell.html
└── shell.spec.ts
```

- Do not write inline templates. This rule differs from the Angular best-practices guide on
  purpose. All components then have the same layout.
- The unit spec tests the component alone, with fake services. It tests what the component shows
  and what it calculates from its state.
- An optional `<name>.integration.spec.ts` tests behaviour that needs the real services or a real
  browser, for example a Spartan overlay.
- Do not test the same behaviour in both specs.
- A component contains only small presentational logic. Put rules and calculations in plain
  functions. Review checks this.

ESLint checks the folder, the template file and the spec file (`local/component-folder`,
`component-max-inline-declarations`).

## Angular

- Use standalone components.
- Use signals: `signal`, `computed`, `input()` and `output()`.
- Use `inject()` for dependencies.
- Do not set `changeDetection`. `OnPush` is the default. The app is zoneless.
- Use the built-in control flow: `@if`, `@for` and `@switch`.
- Use self-closing tags.
- Name files with the Angular style guide: `home.ts`, not `home.component.ts`.
- Name a service after its task, without a type suffix: `theme-settings.ts` exports
  `ThemeSettings`. Do not write `theme.service.ts` or `ThemeService`.
- Mark a service with `@Service()`. Do not use `@Injectable({ providedIn: 'root' })`.
- Do not use `window`, `document`, `localStorage` or `matchMedia` directly in components or
  services. Inject them through `DOCUMENT` or an `InjectionToken`. An example is
  `core/theme/theme-tokens.ts`.
- Write all text in English, directly in the templates.

## Spartan and styling

- Before you write UI, search the Spartan MCP server and `.claude/skills/spartan`.
- Use a Spartan component when one exists. Write your own markup only when no component exists.
- Add a Spartan component with `pnpm ng g @spartan-ng/cli:ui <name>`. Do not copy code from the
  Spartan documentation.
- Import a helm component as `@spartan-ng/helm/<name>`.
- Use semantic tokens such as `bg-background` and `text-muted-foreground`.
- Do not use raw colors. Do not write `dark:` overrides.
- Change the theme variables in `src/styles.css`.
- The Spartan CLI generates the code in `libs/ui`. Change it only on purpose, and keep the Spartan
  conventions there.
- The review does not check any code in `libs/ui`, also not a change in it (ADR-0009).

## Names

Each name tells what it contains and names its subject: `isDeliveryLate`, not `result`, `late` or
`isValid`.

- A function name starts with a verb: `createThemeSettings`.
- A function that converts a value starts with `to`: `toCamelCase`.
- Angular function types (interceptors, guards and resolvers) use the Angular name pattern:
  `errorInterceptor`, `authGuard`.
- A boolean name starts with `is`, `has`, `should` or `can`.
- A name tells the result, not the event: `saveDraft`, not `onSaveClick` or `handleSave`. The only
  exception is the Angular method `handleError`.
- Do not use generic names such as `result`, `data`, `value`, `item`, `temp` or one letter.

ESLint (`@typescript-eslint/naming-convention`) checks the boolean prefixes, the event names and
the generic names. Review checks the other rules.

## Empty line after blocks

Put an empty line after each block statement when a different statement follows:

```ts
if (!isThemePreference(storedPreference)) {
  return 'system';
}

return storedPreference;
```

ESLint (`@stylistic/padding-line-between-statements`) checks and fixes this.

## JSDoc

Write a JSDoc comment for these items:

- each exported function, class, type and interface
- each public method of an exported class
- each shared test helper in `src/testing` and `e2e/fixtures.ts`

These items do not need JSDoc: private helpers, private and protected methods, constructors, spec
files (`*.spec.ts`) and the code in `libs/ui`.

- Start with a summary sentence.
- Add `@param` and `@returns` with a description. Do not put types in the tags.
- Put one empty line between the summary and the tags.

```ts
/**
 * Sets the theme preference. The service then applies and stores it.
 *
 * @param preference The theme that the user chooses.
 */
setPreference(preference: ThemePreference): void {
```

ESLint (`eslint-plugin-jsdoc`) checks this. The fixer of ESLint does not add empty comments.

## Prohibited code

- Do not use `any`.
- Do not use non-null assertions in app code.
- Do not write `#` private members. Use the TypeScript `private` keyword. ESLint checks this.
- Do not write inline `eslint-disable` comments.
- Do not write coverage-ignore comments. A lint rule blocks them.
- Do not hardcode the base href or the repository name. CI calculates the Pages paths.

## Tests

| Layer       | File pattern                | Runs in               | Use it for                                                    |
| ----------- | --------------------------- | --------------------- | ------------------------------------------------------------- |
| Unit        | `*.spec.ts`                 | Vitest and jsdom      | Logic, services and simple components, with fake dependencies |
| Integration | `*.integration.spec.ts`     | Vitest, real Chromium | A full feature: real providers, router and Spartan overlays   |
| E2E         | `e2e/features/**/*.feature` | Playwright BDD        | User flows in the built app (Gherkin), accessibility          |

- Put each test in the cheapest layer that can prove the behaviour.
- Do not test the same behaviour in two layers.
- Name a test double after its role. A fake gives working behaviour or fixed values:
  `fakeStorage`. A spy or a mock checks calls: `consoleErrorSpy`.
- Call the MSW stand-in for the backend the mock API: `mock-api/`.
- Find elements in the order of [Find elements](#find-elements). Do not use CSS selectors.
- Define the API data in each test. Do not import `mock-api/`. See
  [ADR-0007](docs/adr/0007-keep-the-mock-api-outside-src-and-let-each-test-own-its-data.md).
- Follow the e2e rules in [e2e/CLAUDE.md](e2e/CLAUDE.md).

## Find elements

Find each element the way a user finds it. Use the first query in this table that works. Testing
Library and Playwright recommend the same order.

| Order | Testing Library (unit, integration) | Playwright (e2e)             | Use it for                            |
| ----- | ----------------------------------- | ---------------------------- | ------------------------------------- |
| 1     | `getByRole`                         | `getByRole`                  | Each element with a role and a name   |
| 2     | `getByLabelText`                    | `getByLabel`                 | A form field                          |
| 3     | `getByPlaceholderText`              | `getByPlaceholder`           | A form field without a label          |
| 4     | `getByText`                         | `getByText`                  | Text that has no role                 |
| 5     | `getByAltText`, `getByTitle`        | `getByAltText`, `getByTitle` | An image or an element with a `title` |
| 6     | `getByTestId`                       | `getByTestId`                | Only when no query above works        |

- A query by role also checks accessibility. When a screen reader cannot find an element, the
  test also fails.
- A test ID adds markup that only tests use. A test ID also passes when the element is not
  accessible.
- When a test needs a test ID, first try to make the element accessible.
- Review checks this order. ESLint cannot check it, because a test ID is correct in some cases.

Sources: the
[Testing Library query priority](https://testing-library.com/docs/queries/about#priority) and the
[Playwright best practices](https://playwright.dev/docs/best-practices#use-locators).

## Test layout

Unit and integration tests use the arrange-act-assert layout:

- Each test name starts with "should": `it('should show the moon icon while the dark theme is active')`.
- Each test has an arrange block, an act block and an assert block.
- Put one empty line between the blocks. Do not label the blocks with comments.
- Write one case in each `it`. Do not use `it.each`, `test.each` or `describe.each`.
- Put related cases in one `describe`.
- Put one empty line between tests.
- Do not restore spies in a test. Vitest restores each `vi.spyOn()` spy after each test.

Each test file has this order:

1. The imports.
2. The shared constants.
3. The `describe` blocks.
4. The helper functions.

- Write a helper as a function declaration (`function name() {}`). Do not write it as an arrow
  function or a class.
- Do not put a helper in a `describe`.
- A `const` that only one `describe` uses can stay in that `describe`.

```ts
it('should apply and store an explicit preference', () => {
  const { fakeStorage } = provideFakes({ isSystemDark: true });
  const themeSettings = createThemeSettings();

  themeSettings.setPreference('light');
  TestBed.tick();

  expect(themeSettings.resolvedTheme()).toBe('light');
  expect(fakeStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
});
```

ESLint checks the test names, `.each`, the block labels, the empty lines around tests and before
the assert block, and the order in the file. Review checks the empty line between arrange and act.

## Coverage

The coverage rule is based on [TMAP](https://www.tmap.net): code that is not worth a test must not
be in the project.

- The unit and integration tests together cover 100% of the own code.
- The 100% applies to statements, branches, functions and lines.
- A test loads each file in `src/app`.
- `pnpm test:coverage` fails below 100%. CI runs the same check.
- When the report shows untested own code, add a test or remove the code.
- When you cannot test code, change its design or remove it.
- The report does not include type files, `src/main.ts`, `libs/ui`, `src/testing` and test
  files.

## Writing rules

All English text follows a subset of ASD-STE100 (Simplified Technical English). The rules apply to
documentation, Gherkin, code comments, commit messages and pull request descriptions. The STE
dictionary is not part of these rules.

| Rule                                    | Example                                                     |
| --------------------------------------- | ----------------------------------------------------------- |
| Max 20 words per instruction            | "Run `pnpm lint` before you push."                          |
| Max 25 words per description            | "The service stores the theme preference in local storage." |
| One instruction or topic per sentence   | Not: "Run the tests and fix the errors."                    |
| Active voice                            | "ESLint checks the names." Not: "The names are checked."    |
| Simple tenses                           | "The script merges the reports." Not: "will be merging".    |
| Imperative for instructions             | "Add a spec file." Not: "You should add a spec file."       |
| One word per meaning                    | Use "remove" each time, not "remove", "delete" and "drop".  |
| Keep articles                           | "Open the file." Not: "Open file."                          |
| No contractions                         | "do not", not "don't"                                       |
| Max six sentences per paragraph         | Split longer paragraphs.                                    |
| Lists or tables for complex information | Use a table, not a long paragraph.                          |

Review checks these rules.

## Decisions, proposals and dependencies

- Write an ADR for each architectural decision: `pnpm adr:new "Title"`. See
  [docs/adr](docs/adr/README.md).
- Set the final status of an ADR before the merge. `pnpm adr:check` checks this in CI.
- Write an RFC for a large change that needs discussion first: `pnpm rfc:new "Title"`. See
  [docs/rfc](docs/rfc/README.md).
- Get approval from the project owner before you add a dependency. Record the dependency in an ADR.
