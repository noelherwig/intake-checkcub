---
status: accepted
date: 2026-12-18
decision-makers: Noël Herwig
---

# Plan the work in vertical slices with a human review of each change

## Context and Problem Statement

The time for the assignment is limited. The brief asks for one feature that works, a commit history
that shows how the project grew, and code that the author can explain. Claude Code writes most of
the code. We must choose how to divide the work, and how a human stays in control of each change.

## Decision Drivers

- The app must work after each merge, also when the time runs out.
- The history on `main` must show the plan and the steps.
- The author must be able to explain each line of code.
- Each decision must have one owner: a human.

## Considered Options

- Vertical slices, one issue for each pull request, and a fixed loop with a human review
- Horizontal layers (API, logic, UI, tests), one pull request for each layer
- One large pull request for the full feature

## Decision Outcome

Chosen option: "Vertical slices, one issue for each pull request, and a fixed loop with a human
review", because the app works after each merge, and the human decides at fixed moments.

The rules:

| Topic                | Decision                                                                       |
| -------------------- | ------------------------------------------------------------------------------ |
| Slice                | A thin change through all layers. The app works after the merge.               |
| Plan                 | One GitHub milestone for each version. One issue for each slice.               |
| Acceptance criteria  | Gherkin in the issue. The criteria become the `.feature` file of the slice.    |
| Pull request         | One pull request for each issue. The pull request closes the issue.            |
| Plan before the code | Claude Code makes a plan in plan mode. The human corrects the plan first.      |
| Review               | The human reads the full diff and runs the app before the merge.               |
| Merge                | Only the human merges. Claude Code does not merge.                             |
| Notes                | The human records corrections of the AI in [ai-notes.md](../ai-notes.md).      |
| Cut                  | When the time runs out, the human stops after a slice and updates the roadmap. |

CONTRIBUTING.md contains the workflow steps.

### Consequences

- Good, because the app can go to the reviewers after each slice.
- Good, because each pull request is small and easy to review.
- Good, because the issues, the pull requests and the ADRs show the plan and the choices.
- Good, because the notes give examples for the interview about the use of AI.
- Bad, because a slice sometimes changes code from an earlier slice.
- Bad, because the plan step and the review take time for each slice.

## Pros and Cons of the Options

### Vertical slices, one issue for each pull request, and a fixed loop with a human review

- Good, because the risk of a half feature is small.
- Good, because each slice has tests in all layers.
- Bad, because the first slices have little depth.

### Horizontal layers, one pull request for each layer

- Good, because each layer is complete in one step.
- Bad, because the app works only after the last layer.
- Bad, because a mistake in the API contract shows only when the UI uses it.

### One large pull request for the full feature

- Good, because there is no overhead for issues and pull requests.
- Bad, because the history does not show how the project grew.
- Bad, because a large diff is hard to review and to explain.
