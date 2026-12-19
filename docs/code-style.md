# Code style

This file contains the rules for the code in `src/`. The process rules are in
[CONTRIBUTING.md](../CONTRIBUTING.md). The test rules are in [testing.md](testing.md).

## Contents

- [Files in `src/app`](#files-in-srcapp)
- [Components](#components)
- [Angular](#angular)
- [Spartan and styling](#spartan-and-styling)
- [Names](#names)
- [Empty line after blocks](#empty-line-after-blocks)
- [JSDoc](#jsdoc)
- [Prohibited code](#prohibited-code)

## Files in `src/app`

| Code                                 | Location                                       |
| ------------------------------------ | ---------------------------------------------- |
| A function that other files use      | Its own file: `is-late.ts` exports `isLate`    |
| A function that works without the UI | Its own file, also with one user               |
| Another function that one file uses  | Private in that file                           |
| A type that belongs to one function  | The file of that function                      |
| A type that several files share      | A type file: `theme-preference.ts`             |
| A shared constant                    | `<noun>.ts`                                    |
| A constant that only one file uses   | Private in that file                           |
| A component                          | Its own folder: `shell/shell.ts`               |
| A service or a directive             | Its own file. It is not a plain function file. |

- A plain function file exports one function. The function name is the file name in camelCase.
- Each function file has its own spec file.
- A type file has the name of its type: `theme-preference.ts` exports `ThemePreference`.
- A type file with related types has the name of their common topic: `member.ts`.
- A type file exports only types. Do not use a type suffix such as `.types.ts`.
- A constant file can also export the type that comes from the constant: `weekday.ts` exports
  `WEEKDAY` and `Weekday`.
- Do not write barrel files (`index.ts`, `export … from`).

The local ESLint rule `local/one-function-per-file` checks the function files, the spec files and
the barrel files. The coverage check finds a type file from its content, not from its name. Review
checks the names of the type files, and if a function or a type is shared.

### Placement of components

Put a component as close as possible to the code that uses it. See
[ADR-0010](adr/0010-add-a-pages-layer-above-the-features.md).

| Component                                        | Location                                    |
| ------------------------------------------------ | ------------------------------------------- |
| A page: a component that a route loads           | `pages/<page>/`                             |
| A tab or a sub-page of a page                    | A subfolder in the folder of that page      |
| A component with domain state or domain logic    | `features/<name>/<component>/`              |
| A child component that only one component uses   | A subfolder in the folder of that component |
| A domain component that several pages use        | The folder of its feature                   |
| A component without domain logic that others use | `shared/`                                   |
| A component of the app layout, such as the shell | `core/`                                     |

- A page is thin. It sets the layout and the heading, and it shows feature components.
- A page has no domain state and no domain logic. Put that in a feature component.
- A tab is also a page. The rules for a page also apply to a tab.
- When a second user needs a component, move the component to the folder in the table above.
- Do not put a shared component directly in `pages/` or `features/`. ESLint reads each folder
  there as a page or a feature.
- Do not make type folders such as `components/`, `services/` or `models/`.
- The tree has no fixed depth limit. Review decides when a tree is too deep.

```
pages/attendance/
└── attendance.ts|html|spec.ts          heading and <app-attendance-sheet />
features/attendance/
├── attendance-sheet/                   the state and the logic of the sheet
│   └── attendance-sheet.ts|html|spec.ts
├── member-api.ts
└── get-latest-meeting-date.ts
```

ESLint (`no-restricted-imports`) blocks `inject`, signals and `HttpClient` in a page. A page can
use `input()` for route parameters. Review checks the other rules.

## Components

Each component has its own folder with the same name. The folder contains the class, a separate
template file and a unit spec file. It can also contain the folders of its child components.
A page folder can also contain the routes file of the page: `<page>-routes.ts`. A component
folder contains no other files:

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
- A component contains only logic for its UI. A `computed` signal can map, count or look up its
  state.
- Put logic that works without the UI in a plain function in its own file. Examples are a
  business rule, a date calculation and a validation rule.
- This rule also applies when only the component uses the function. The function then has its own
  spec file.
- Keep logic that only drives the UI of the component private in the component file. An example
  is the conversion of a save request to the save status. The unit spec of the component tests it.
- The source of these rules is the Angular style guide: "Keep components and directives focused
  on presentation".
- A method that only updates the state of the component can stay in the component. The unit
  spec of the component tests each case.
- Review checks these rules.

ESLint checks the folder, the template file and the spec file (`local/component-folder`,
`component-max-inline-declarations`).

### Templates

A template shows the state of the component. The component class calculates that state.

| Code                                                           | Location                                |
| -------------------------------------------------------------- | --------------------------------------- |
| A signal read: `members()`, `memberList.isLoading()`           | The template                            |
| A pipe: `meetingDate \| date: 'EEEE d MMMM y'`                 | The template                            |
| A method call in an event binding: `togglePresence(member.id)` | The template                            |
| A display choice: `member.isPresent ? 'Present' : 'Absent'`    | The template                            |
| A lookup: `presentMemberIds().has(member.id)`                  | A `computed` signal in the class        |
| A count or a filter: `presentMemberIds().size`                 | A `computed` signal in the class        |
| A conversion of an event value: `$event === 'on'`              | The method that the event binding calls |

- Do not call a function with arguments in a template. A method call in an event binding is the
  only exception.
- Do not call a method on the result of a call, for example `presentMemberIds().values()`.
- Put lookups, counts and filters in a `computed` signal in the class.
- Let the method of an event binding convert the event value.

ESLint (`local/template-no-logic`) checks the calls. Review checks the other logic in templates,
for example a comparison.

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
- Do not add a `$` suffix to a name, also not to an observable: `members`, not `members$`. The
  name tells what the code gives, not its type.
- A page has the name of what the user sees or does, with no suffix: `attendance`, not
  `attendance-page`.
- A routes file has a hyphen, not a dot: `attendance-dashboard-routes.ts`. Only the CLI files
  `app.routes.ts` and `app.config.ts` keep the dot.

ESLint (`@typescript-eslint/naming-convention`) checks the boolean prefixes, the event names, the
generic names and the `$` suffix. Review checks the other rules.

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
