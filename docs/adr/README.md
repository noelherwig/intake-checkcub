# Architecture Decision Records

This folder holds the architecture decisions of the project. Each decision is one file in the
[MADR](https://adr.github.io/madr/) format.

- Write an ADR when you make an architectural decision. A new dependency is an architectural
  decision.
- Run `pnpm adr:new "Short title"` to make a new ADR. The script copies `template.md` and adds the
  ADR to the index below.
- Give each ADR one of these statuses: `proposed`, `accepted`, `rejected`, `deprecated` or
  `superseded by ADR-XXXX`.
- Set the final status before you merge the ADR. The merge is the decision. `pnpm adr:check`
  fails in CI when an ADR is `proposed` or has an unknown status. See
  [ADR-0005](./0005-merge-an-adr-only-with-a-final-status.md).
- Do not change the decision in an accepted ADR. Write a new ADR that supersedes it.
- Start with an [RFC](../rfc/README.md) when a change needs discussion first.

## Index

<!-- adr-index:start -->

- [ADR-0001](./0001-limit-the-first-version-to-taking-attendance.md): Limit the first version to taking attendance
- [ADR-0002](./0002-mock-the-api-with-msw.md): Mock the API with MSW
- [ADR-0003](./0003-save-the-attendance-with-a-debounced-autosave.md): Save the attendance with a debounced autosave
- [ADR-0004](./0004-merge-pull-requests-with-a-squash-merge.md): Merge pull requests with a squash merge
- [ADR-0005](./0005-merge-an-adr-only-with-a-final-status.md): Merge an ADR only with a final status
- [ADR-0006](./0006-plan-the-work-in-vertical-slices-with-a-human-review-of-each-change.md): Plan the work in vertical slices with a human review of each change
- [ADR-0007](./0007-keep-the-mock-api-outside-src-and-let-each-test-own-its-data.md): Keep the mock API outside src and let each test own its data
- [ADR-0008](./0008-control-the-api-in-e2e-tests-with-msw-playwright.md): Control the API in e2e tests with msw-playwright
- [ADR-0009](./0009-accept-the-generated-spartan-components-without-a-review.md): Accept the generated Spartan components without a review
- [ADR-0010](./0010-add-a-pages-layer-above-the-features.md): Add a pages layer above the features
- [ADR-0011](./0011-put-the-meeting-date-in-the-url.md): Put the meeting date in the URL

<!-- adr-index:end -->
