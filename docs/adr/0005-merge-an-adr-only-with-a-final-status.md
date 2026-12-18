---
status: accepted
date: 2026-12-18
decision-makers: Noël Herwig
---

# Merge an ADR only with a final status

## Context and Problem Statement

`pnpm adr:new` gives each new ADR the status `proposed`. ADR-0001 to ADR-0004 went into `main`
with that status, but the project owner accepted them with the merge. Nothing in the workflow
changed the status, so the status in the files was wrong.

## Decision Drivers

- The status of an ADR on `main` must be correct.
- The check must not depend on the memory of a person.
- The RFCs are the place for open proposals (see [docs/rfc](../rfc/README.md)).
- A new dependency needs an ADR, so the check must not add a dependency.

## Considered Options

- A CI check that blocks an ADR without a final status
- A checkbox in the pull request template
- The status of each ADR in the index of `docs/adr/README.md`

## Decision Outcome

Chosen option: "A CI check that blocks an ADR without a final status", because the ruleset of
`main` requires the CI checks. A pull request then cannot merge with a wrong status.

The rules:

| Topic           | Decision                                                                      |
| --------------- | ----------------------------------------------------------------------------- |
| Final statuses  | `accepted`, `rejected`, `deprecated` and `superseded by ADR-XXXX`.            |
| `proposed`      | Allowed on a branch. Not allowed on `main`.                                   |
| The moment      | The author sets the final status before the merge. The merge is the decision. |
| Open proposals  | Write an RFC. An RFC can stay open on `main`.                                 |
| The check       | `pnpm adr:check` runs `scripts/check-adr-status.mjs` in the CI quality job.   |
| The script test | `pnpm test:scripts` runs the tests with `node:test`. No new dependency.       |

### Consequences

- Good, because a wrong status cannot go into `main`.
- Good, because the check also finds a status with a typing error.
- Good, because the separation between an RFC (a proposal) and an ADR (a decision) is clear.
- Bad, because the pull request of an ADR fails CI until the author sets the final status.
- Bad, because the scripts get a second test runner next to Vitest.

## Pros and Cons of the Options

### A CI check that blocks an ADR without a final status

- Good, because it works without the memory of a person.
- Good, because the error message tells which file to change.
- Bad, because it is a script with its own tests to maintain.

### A checkbox in the pull request template

- Good, because it is the simplest option.
- Bad, because the template already has a checkbox for ADRs, and the status was still wrong.

### The status of each ADR in the index of `docs/adr/README.md`

- Good, because a reader sees the status of all ADRs in one list.
- Bad, because it only shows the problem. It does not block a merge.
