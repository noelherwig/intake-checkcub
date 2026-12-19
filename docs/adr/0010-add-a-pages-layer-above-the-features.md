---
status: accepted
date: 2026-12-19
decision-makers: Noël Herwig
---

# Add a pages layer above the features

## Context and Problem Statement

The folder `features/attendance/` contains the attendance page and the domain code: `MemberApi`,
the member types and the date logic. New pages and child components make this folder larger. In
that folder, you cannot see which components are pages. Where do pages, their child components
and the domain code go?

## Decision Drivers

- A reader sees at a glance which components are pages.
- ESLint checks the structure. Review does not have to find each mistake.
- The [Angular style guide](https://angular.dev/style-guide#organize-your-project-by-feature-areas)
  groups code by feature area. It advises against type folders such as `components/` and against
  type suffixes such as `.component.ts`.
- Code stays close to the code that uses it (colocation).
- The code style forbids barrel files (`index.ts`).

## Considered Options

- A pages layer above the features, from the layers of Feature-Sliced Design
- Pages and the shared components side by side in the feature folder
- A `ui/` folder in each feature for the shared components
- Full Feature-Sliced Design: layers, segments and public APIs

## Decision Outcome

Chosen option: "A pages layer above the features", because ESLint can check it, and a reader can
see each page at a glance. It also keeps the Angular conventions inside each layer.

| Code                                       | Location                                   |
| ------------------------------------------ | ------------------------------------------ |
| A route target: a thin page                | `pages/<page>/`, for example `attendance/` |
| A tab or a sub-page of a page              | A subfolder in the folder of that page     |
| A component with domain state or logic     | `features/<name>/<component>/`             |
| Domain code: a service, a type, a function | `features/<name>/`                         |
| A child component that one component uses  | The folder of that component               |
| Domain code that several pages use         | The folder of its feature                  |
| Code without domain logic that others use  | `shared/`                                  |
| App-wide code and singletons               | `core/`                                    |

A page is thin. It sets the layout and the heading, and it shows the components of one or more
features. It has no domain state and no domain logic. The feature owns that logic. An example is
`features/attendance/attendance-sheet/`. A tab is also a page, so a tab is also thin.

- The layers are root → `pages` → `features` → `core` → `shared` → `libs/ui`. Each layer imports
  only from the layers below it.
- A page does not import a different page. A feature does not import a different feature.
- A page has the name of what the user sees or does, with no suffix: `attendance`, not
  `attendance-page`.
- `app.routes.ts` loads only pages.
- When a page has child routes, it gets a routes file with a hyphen in its folder:
  `attendance-dashboard-routes.ts`. `app.routes.ts` and `app.config.ts` keep their CLI names.
- Only pages have routes files. A routes file in a feature cannot load a page.
- When a second user needs a component, move the component to the folder in the table above.
  Do not move it to `pages/` or `features/`. ESLint reads each folder there as a page or a
  feature.
- The tree has no fixed depth limit. Review decides when a tree is too deep.

ESLint checks these rules:

| Rule                                         | ESLint rule                                |
| -------------------------------------------- | ------------------------------------------ |
| The layers and the imports between them      | `boundaries/dependencies`                  |
| A page does not inject, store or load data   | `no-restricted-imports` in `src/app/pages` |
| `app.routes.ts` loads only pages             | `no-restricted-syntax` in `app.routes.ts`  |
| Each component has its own folder and a spec | `local/component-folder`                   |

We use only the layers of Feature-Sliced Design. We do not use these parts:

| Part                                 | Reason                                                          |
| ------------------------------------ | --------------------------------------------------------------- |
| `widgets` and `entities` layers      | The app is small. Add `entities` with a new ADR when necessary. |
| "Feature" as one user action         | In this project, a feature is a domain area.                    |
| Segments: `ui/`, `model/`, `api/`    | Segments are type folders.                                      |
| Public APIs: an `index.ts` per slice | These are barrel files.                                         |

### Consequences

- Good, because each route target is in `pages/`.
- Good, because ESLint (`boundaries/dependencies`) blocks imports between pages and from a
  feature to a page. This includes dynamic imports.
- Good, because ESLint blocks state and data access in a page.
- Good, because a page can use more than one feature.
- Good, because the logic of a domain stays in its feature folder.
- Bad, because each page adds a small component around the feature components.
- Bad, because a component moves when a second user needs it.

## Pros and Cons of the Options

### A pages layer above the features

- Good, because the folder shows which components are pages.
- Good, because ESLint checks the layers.
- Good, because it follows the Angular conventions inside each layer.
- Bad, because each page adds a small component around the feature components.

### Pages and the shared components side by side in the feature folder

- Good, because all code of a domain is in one folder.
- Bad, because a page and a shared component look the same in the folder.
- Bad, because ESLint cannot see the difference between a page and a component.

### A `ui/` folder in each feature for the shared components

- Good, because all code of a domain is in one folder.
- Bad, because `ui/` is a type folder.
- Bad, because a page cannot use the code of a different feature.

### Full Feature-Sliced Design

- Good, because it is a documented methodology with lint tools.
- Bad, because segments are type folders, and public APIs are barrel files.
- Bad, because "feature" has a different meaning there.
- Bad, because there is little Angular guidance for it.
- Bad, because the app is too small for six layers.

## More Information

Because of time constraints, we accept this structure for now. These points stay open:

| Open point                                          | Rule until a new ADR                                                  |
| --------------------------------------------------- | --------------------------------------------------------------------- |
| A page connects two features, for example with data | Do not build it. Write an ADR first.                                  |
| The `entities` layer for domain types of all areas  | Keep the types in the feature. Move them with an ADR.                 |
| An ESLint check for the depth of the tree           | Review decides when a tree is too deep.                               |
| A stub for the feature components in a page spec    | The page spec renders the real feature components with fake services. |
