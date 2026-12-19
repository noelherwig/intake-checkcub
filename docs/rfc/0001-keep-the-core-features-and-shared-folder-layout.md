---
status: Draft
date: 2026-12-19
author: N.M.G. Herwig
related-adrs: []
---

# Keep the core, features and shared folder layout

## Summary

This RFC proposes to keep the `core`, `features` and `shared` folders in `src/app`. The RFC compares
the layout with the official Angular guidance and with four other common layouts. The conclusion is
that the layout agrees with the current Angular guidance and is a good fit for an app of this size.
After the review, an ADR records the decision. The ADR also records the rules that keep `shared`
small.

## Motivation

The project uses the layout since the start, but no ADR records it. The layout comes from the time
of NgModules. Then, the Angular style guide recommended a `CoreModule` and a `SharedModule`. Angular
now uses standalone components, and the current style guide does not mention `core` or `shared`.

Thus, a new contributor can ask these questions:

- Is the layout still a best practice, or is it a habit from older Angular versions?
- Must the project move to a newer layout before the app grows?

If we do nothing, the layout stays, but the reasons for it are not written. Each new contributor
can then start the same discussion again.

## Proposed design

Keep the current layout and the current dependency rules. `eslint-plugin-boundaries` already
checks them.

| Folder            | Contents                                            | Can import                                  |
| ----------------- | --------------------------------------------------- | ------------------------------------------- |
| `core`            | App-wide code and singletons: shell, theme, errors  | `core`, `shared`, `libs/ui`                 |
| `features/<name>` | One lazy-loaded user flow with its own API and data | its own folder, `core`, `shared`, `libs/ui` |
| `shared`          | Reusable code without business logic                | `shared`, `libs/ui`                         |

### Comparison with the current Angular guidance

The [Angular style guide](https://angular.dev/style-guide) has these rules for the structure:

| Rule in the style guide                                         | This project                                     |
| --------------------------------------------------------------- | ------------------------------------------------ |
| Organize the project into subdirectories by feature or by theme | `features/<name>`, and `core/theme`, `core/http` |
| Do not make folders by type, such as `components` or `services` | There are no type folders                        |
| Put the tests in the same directory as the code                 | Each spec file is next to its code               |
| Prefer one concept for each file                                | `local/one-function-per-file` checks this        |
| Do not use generic file names such as `utils.ts` or `common.ts` | Review checks this                               |

The style guide does not prohibit `core` or `shared`. The names are themes, not types. The layout
thus agrees with the current guidance.

### What changed since NgModules

Before standalone components, `core` had a technical task. The app imported `CoreModule` one time,
so its providers were singletons. Today, `@Service()` and `providedIn: 'root'` give singletons
without a module. `core` is now only a name for app-wide code. This RFC keeps the name because it
tells the reader where the shell, the theme and the error handler are.

### Rules that keep `shared` small

The most frequent problem of this layout is a large `shared` folder with unrelated code. The
project already has these rules against it:

- `shared` contains no business logic.
- `shared` cannot import from `core` or `features`. ESLint checks this.
- Code stays in its feature until a second feature uses it.

The ADR records these rules and the reasons for them.

## Alternatives

| Layout                                          | Source                                                 | Why we do not propose it now                                                                                                              |
| ----------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Feature folders only, no `core` or `shared`     | [Angular style guide](https://angular.dev/style-guide) | The guide does not say where app-wide code goes. Without `core` and `shared`, ESLint cannot check the dependency direction.               |
| Domains with the layers feature, ui, data, util | Nx, Manfred Steyer and Sheriff                         | The layout is for large apps with several teams. One feature with one API service does not need four layers.                              |
| Feature-Sliced Design                           | [feature-sliced.design](https://feature-sliced.design) | The layout has seven layers and comes from the React community. It is not common in Angular projects.                                     |
| `core`, `layout`, `ui`, `pattern`, `feature`    | Tomas Trajan, _Angular Enterprise Architecture_        | The layout is close to ours. It separates the shell (`layout`) from `core`. Our shell is one component, so a separate folder adds little. |
| Folders by type: `components`, `services`       | Old tutorials                                          | The Angular style guide advises against it.                                                                                               |

The domain layout and Feature-Sliced Design are good options when the app grows. Both layouts
start from feature folders, so a later move from our layout is possible.

## Drawbacks

- `core` and `shared` are names from the NgModule time. Some people think that they need modules.
- The layout has no place for business code that two features share. `shared` prohibits business
  logic, and `core` is for app-wide code. See the open questions.
- A large app with many teams can need a stricter layout later.

## Open questions

- Where does a business type go when two features use it? Options are `core`, a new `domain`
  folder, or a copy in each feature.
- Do we move the shell to its own `layout` folder, as Tomas Trajan proposes?
- At which size do we examine the domain layout again? An example is five features or a second
  team.

## Sources

- [Angular style guide](https://angular.dev/style-guide)
- [Angular Architects: Strategic design with Sheriff](https://www.angulararchitects.io/en/?p=7366)
- [Feature-Sliced Design: overview](https://feature-sliced.design/docs/get-started/overview)
- [Tomas Trajan: Top 10 Angular architecture mistakes](https://tomastrajan.medium.com/top-10-angular-architecture-mistakes-you-really-want-to-avoid-bbb98d71ca1c)
