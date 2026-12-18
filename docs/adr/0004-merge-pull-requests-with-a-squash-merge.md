---
status: accepted
date: 2026-12-18
decision-makers: Noël Herwig
---

# Merge pull requests with a squash merge

## Context and Problem Statement

Each change goes to `main` through a pull request. Nobody commits to `main` directly. The brief
asks if the commit history shows how the project grew. We must choose how a pull request goes into
`main`: as one commit, or with all the commits of its branch.

## Decision Drivers

- The history of `main` must show how the project grew, one step at a time.
- Each pull request must be small and have one focus.
- release-please makes the version and the changelog from the commits on `main`.
- The template already uses squash merges (`scripts/setup-repo.sh` and CONTRIBUTING).

## Considered Options

- Squash merge
- Merge commit
- Rebase merge

## Decision Outcome

Chosen option: "Squash merge", because a small pull request with one focus is a better unit of
growth than many small commits.

Each pull request becomes one commit on `main`. The title of the pull request is the commit
message, in the Conventional Commits format. The commits on the branch stay visible in the closed
pull request on GitHub.

### Consequences

- Good, because each commit on `main` is one complete step that is reviewed.
- Good, because the history of `main` is short and easy to read.
- Good, because release-please gets one clear commit for each change.
- Good, because the decision forces small pull requests. A large pull request becomes one large
  commit, and that is visible.
- Bad, because the small steps inside a pull request are not on `main`. They are only in the pull
  request on GitHub.

## Pros and Cons of the Options

### Squash merge

- Good, because one pull request is one commit on `main`.
- Good, because the commits on the branch can be small work-in-progress steps.
- Bad, because the commits on the branch are not on `main`.

### Merge commit

- Good, because `main` keeps each commit of each branch.
- Bad, because the history of `main` gets long, with many small and fix-up commits.
- Bad, because release-please also reads the commits of the branch.

### Rebase merge

- Good, because the history of `main` is linear and keeps each commit.
- Bad, because each commit on the branch must be clean, because each one goes to `main`.
- Bad, because the history of `main` gets long.
