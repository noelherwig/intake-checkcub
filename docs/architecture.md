# Architecture

This page describes the structure of the app and the tools around it. It shows the current state.
The code and test rules are in [CONTRIBUTING.md](../CONTRIBUTING.md). The decisions of the project
are in the [ADRs](./adr/README.md).

## Technology

| Area              | Tool                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------ |
| Framework         | Angular: standalone components, signals, zoneless, `OnPush` as the default           |
| Build / workspace | Angular CLI (not Nx)                                                                 |
| UI components     | Spartan NG (brain and helm), Tailwind CSS, neutral theme                             |
| Language          | English only, text directly in the templates, no i18n library                        |
| Package manager   | pnpm, with the version in the `packageManager` field of `package.json`               |
| Tests             | Vitest with jsdom (unit), Vitest browser mode (integration), Playwright BDD with axe |
| Code quality      | ESLint, Prettier, Husky, lint-staged, commitlint                                     |
| Repository and CI | GitHub, GitHub Actions, CodeQL, Dependabot, release-please                           |
| Hosting           | Single-page application on GitHub Pages                                              |

## Source layout

```
src/
├── main.ts                    bootstrap only
├── styles.css                 Tailwind and the Spartan theme variables (semantic tokens)
├── app/
│   ├── app.ts, app.html       root component
│   ├── app.config.ts          app-wide providers
│   ├── app.routes.ts          top-level routes, all lazy
│   ├── core/                  app-wide code that the app loads one time
│   │   ├── app-info.ts        app name and similar constants
│   │   ├── error-handling/    GlobalErrorHandler
│   │   ├── http/              HTTP interceptors (errorInterceptor)
│   │   ├── not-found/         page for the wildcard route (NotFound)
│   │   ├── shell/             Shell component (header, skip link, <router-outlet>)
│   │   └── theme/             ThemeSettings, browser API tokens, theme types
│   │       └── theme-toggle/  ThemeToggle component
│   ├── shared/                reusable code without business logic
│   └── features/
│       └── home/              one folder for each lazy-loaded feature (Home)
└── testing/                   test setup and test helpers
libs/ui/                       generated Spartan helm components (@spartan-ng/helm/<name>)
e2e/                           Playwright BDD features and steps
eslint-rules/                  local ESLint rules
scripts/                       repository scripts (coverage, Pages base href, e2e server, ADR and RFC files, ADR check)
docs/                          architecture, ADRs and RFCs
```

## Layers and dependency rules

ESLint (`eslint-plugin-boundaries`) checks these rules. `pnpm lint` shows each violation as an
error.

| Code                                                    | Can import                                  |
| ------------------------------------------------------- | ------------------------------------------- |
| Root files (`app.ts`, `app.config.ts`, `app.routes.ts`) | all code                                    |
| `core`                                                  | `core`, `shared`, `libs/ui`                 |
| `features/<name>`                                       | its own folder, `core`, `shared`, `libs/ui` |
| `shared`                                                | `shared`, `libs/ui`                         |
| `*.spec.ts`                                             | the code above, and `src/testing`           |

```
          root (app.ts, app.config.ts, app.routes.ts)
             │
     ┌───────┼──────────────┐
     ▼       ▼              ▼
 features ──► core ──► shared ──► libs/ui
     │                   ▲           ▲
     └───────────────────┴───────────┘
```

- A feature does not import from a different feature. When two features use the same code, move
  that code to `shared` or `core`.
- Code without business logic goes to `shared`. App-wide code and singletons go to `core`.
- Use the path aliases `@core/*`, `@shared/*`, `@features/*` and `@testing/*`.

### Where code goes

| Code                                                     | Location                                               |
| -------------------------------------------------------- | ------------------------------------------------------ |
| A page or a flow that the user opens through a route     | `features/<name>/`                                     |
| A singleton service, an interceptor, an error handler    | `core/`                                                |
| The layout of the app                                    | `core/`                                                |
| A pipe, a directive, a utility, a wrapper around Spartan | `shared/`                                              |
| A Spartan helm component                                 | `libs/ui/`, with `pnpm ng g @spartan-ng/cli:ui <name>` |
| A test helper, a fake, a setup file                      | `src/testing/`                                         |

## Runtime wiring

`app.config.ts` registers these app-wide providers:

- `provideBrowserGlobalErrorListeners()`, and `GlobalErrorHandler` as the `ErrorHandler`
- `provideRouter(routes, withComponentInputBinding())`, which binds route parameters to component
  inputs
- `provideHttpClient(withInterceptors([errorInterceptor]))`
- `provideSpartanHlm()`

`app.routes.ts` loads each page lazily with `loadComponent`. The wildcard route `**` loads
`core/not-found`. Each route sets its own `title` from `APP_NAME` in `core/app-info.ts`.

### Add a feature

1. Make the folder `src/app/features/<name>/` with the component, its template and its spec file.
2. Add a lazy route in `app.routes.ts`.
3. Add tests in the correct layer. Add a Gherkin feature in `e2e/features/@<name>/` for the user
   flow.

## Browser APIs

Components and services do not use `window`, `document`, `localStorage` or `matchMedia` directly.
They inject these APIs through `DOCUMENT` or an `InjectionToken`. The theme tokens are in
`core/theme/theme-tokens.ts`. Unit tests replace the tokens with fakes, for example
`src/testing/fake-media-query.ts`.

## Theme and styling

- The theme variables for light and dark are in `src/styles.css`.
- `ThemeSettings` adds or removes the `dark` class on `<html>`.
- The user chooses light, dark or system in the theme toggle in the shell.
- The app stores the choice in `localStorage`.
- An inline script in `src/index.html` applies the stored theme before Angular starts.

## Tests

The project has three test layers.

| Layer       | File pattern               | Location                          | Runs in               | Command                 |
| ----------- | -------------------------- | --------------------------------- | --------------------- | ----------------------- |
| Unit        | `*.spec.ts`                | next to the file under test       | Vitest and jsdom      | `pnpm test:unit`        |
| Integration | `*.integration.spec.ts`    | next to the feature or root files | Vitest, real Chromium | `pnpm test:integration` |
| E2E         | `*.feature` + `*.steps.ts` | `e2e/features/@<area>/`           | Playwright BDD        | `pnpm e2e`              |

### Integration tests

Integration tests are in `src/`, next to the code that they test. There is no separate folder.
The `integration` configuration of the `test` target in `angular.json` runs each
`**/*.integration.spec.ts` file in Chromium. The unit run does not include these files.

| Scope                                           | File                                                 |
| ----------------------------------------------- | ---------------------------------------------------- |
| The full app (shell, routing, not-found, theme) | `src/app/app.integration.spec.ts`                    |
| One feature                                     | `src/app/features/<name>/<name>.integration.spec.ts` |
| A `core` area that needs a real browser         | `src/app/core/<area>/<area>.integration.spec.ts`     |

Render the app with the real providers from `appConfig`. An example is `renderApp` in
`app.integration.spec.ts`.

### E2E tests

- `pnpm e2e` runs `bddgen` and then `playwright test`.
- `bddgen` writes the generated specs to `.features-gen/`. Git ignores this folder.
- The tests run against the production build. The build uses the base href `/pages/`.
- `scripts/serve-pages.mjs` serves the build like GitHub Pages. An unknown URL gives `index.html` with status 404.
- Chromium runs on your computer. Chromium, Firefox and WebKit run in CI.
- The e2e rules are in [`e2e/CLAUDE.md`](../e2e/CLAUDE.md).

### Setup and coverage

- The setup files are `src/testing/setup-unit.ts` and `src/testing/setup-integration.ts`.
- The Vitest configurations are `vitest.unit.config.mts` and `vitest.integration.config.mts`.
- `pnpm test:coverage` runs the unit and integration layers.
- `scripts/coverage-merge.mjs` merges the two layers into one report.
- The script fails when the coverage is below 100%.
- The script also fails when a file in `src/app` is not loaded by a test.
- The coverage rule is in [CONTRIBUTING.md](../CONTRIBUTING.md#coverage).

## Git hooks

`pnpm install` installs the Git hooks with Husky.

| Hook       | Action                                                   |
| ---------- | -------------------------------------------------------- |
| pre-commit | lint-staged runs ESLint and Prettier on the staged files |
| commit-msg | commitlint checks the Conventional Commits format        |
| pre-push   | `pnpm typecheck` and `pnpm test:unit`                    |

## Delivery

| Topic         | Behaviour                                                                                         |
| ------------- | ------------------------------------------------------------------------------------------------- |
| Workflows     | The workflows are in `.github/workflows`.                                                         |
| Deployment    | After CI passes on `main`, the deploy workflow publishes the build to the `gh-pages` branch.      |
| PR previews   | Each pull request gets a preview at `<pages-url>/pr-preview/pr-<number>/`.                        |
| Base href     | CI calculates the base href from the repository name with `scripts/pages-base-href.mjs`.          |
| Deep links    | The build copies `index.html` to `404.html`.                                                      |
| Releases      | release-please keeps a Release PR open. A merge of that PR makes a version tag and a release.     |
| Dependencies  | Dependabot opens weekly grouped updates for npm and GitHub Actions. Nothing merges automatically. |
| Repo settings | `scripts/setup-repo.sh` applies the GitHub settings one time for each new repository.             |

A deployment of `main` does not depend on a release.

## Change the architecture

1. Write an RFC first when the change needs discussion (`pnpm rfc:new "Title"`).
2. Record the decision in an ADR (`pnpm adr:new "Title"`).
3. Set the final status of the ADR before the merge. `pnpm adr:check` fails in CI on `proposed`.
4. Update this page in the same pull request.
