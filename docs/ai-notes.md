# AI notes

This file records how Claude Code helped in this project, and where a human corrected it or
decided. The workflow is in [CONTRIBUTING.md](../CONTRIBUTING.md#work-with-claude-code). The
decision is in [ADR-0006](adr/0006-plan-the-work-in-vertical-slices-with-a-human-review-of-each-change.md).

Add one row for each event that is worth a mention. Keep each row short.

| Date       | Issue or PR | What happened                                                                                                                                  | Result                                                                     |
| ---------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 2026-12-18 | #1, #2      | ADR-0001 to ADR-0004 went into `main` with the status `proposed`. Nobody saw the problem before the merge. The owner found it later.           | #2 accepted the ADRs.                                                      |
| 2026-12-18 | #3          | The owner asked how to prevent the problem. Claude Code proposed a CI check instead of a checkbox in the pull request template.                | ADR-0005 and `pnpm adr:check`. The template repository got the same check. |
| 2026-12-18 | #4 to #9    | Claude Code first proposed horizontal layers. Then it proposed vertical slices, because the app then works after each merge. The owner agreed. | ADR-0006, the milestone and six issues.                                    |
