---
status: accepted
date: 2026-12-18
decision-makers: Noël Herwig
---

# Accept the generated Spartan components without a review

## Context and Problem Statement

The Spartan CLI generates the helm components in `libs/ui`, for example `alert`, `item` and
`spinner`. Each component adds a number of files. CONTRIBUTING says: "Do not merge code that you
cannot explain." A line-by-line review of each generated component takes too much time for the
assignment. Do we review the generated code, or do we accept it as it is?

## Decision Drivers

- The time for the assignment is limited (ADR-0001).
- Spartan is a maintained library. Its components follow the shadcn/ui patterns and use the
  accessible Spartan brain primitives.
- The app must still pass the accessibility checks (axe) and the tests.
- The project must show that each omission is a decision.

## Considered Options

- Review each generated component line by line
- Accept the generated components without a review
- Build and maintain a design system

## Decision Outcome

Chosen option: "Accept the generated components without a review", because the time goes to the
attendance feature, and the tests check how the app uses the components.

| Topic       | Decision                                                                                       |
| ----------- | ---------------------------------------------------------------------------------------------- |
| Scope       | Only the code that the Spartan CLI generates in `libs/ui`, without changes.                    |
| Review      | The review does not cover that code. We assume that it is correct.                             |
| Own changes | A change to `libs/ui` is own code. The review covers it (CONTRIBUTING, "Spartan and styling"). |
| Usage       | The review and the tests cover how the app uses the components.                                |
| Checks      | axe and the e2e scenarios check the rendered components. The coverage report skips `libs/ui`.  |

This decision is an exception to "Do not merge code that you cannot explain". The exception
applies only to the generated code in `libs/ui`.

In a real-world application, a design system owns these components. A team reviews, tests and
documents each component one time. The apps then use the design system as a dependency. The
[roadmap](../roadmap.md) lists this.

### Consequences

- Good, because the time goes to the feature, its tests and its documentation.
- Good, because the tests still find problems in the rendered result. For example, axe found a
  color contrast problem in the alert description in PR #13.
- Bad, because a bug or an accessibility problem in a generated component can stay unnoticed until
  a test or a user finds it.
- Bad, because nobody in the project can explain each line in `libs/ui`.

## Pros and Cons of the Options

### Review each generated component line by line

- Good, because each merged line is explained.
- Bad, because it takes a lot of time for code that the project does not change.

### Accept the generated components without a review

- Good, because it costs no review time.
- Bad, because the project trusts the quality of the library.

### Build and maintain a design system

- Good, because a team reviews each component one time, and all apps get the same quality.
- Good, because the components get their own tests and documentation.
- Bad, because it is a separate product. It is too large for this assignment.
