# Background

Checkcub is the third version of the attendance app of our scout cub group (welpen). The group
meets every Friday. A leader takes the attendance at each meeting. The assignment is in
[the brief](brief.md).

## Earlier versions

| Version | Stack                                                                                                                             | What it fixed                            | Problem that stayed                                                                                                                                                                   |
| ------- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0       | A piece of paper with the names of the cubs.                                                                                      |                                          |                                                                                                                                                                                       |
| 1       | A plain Angular app. Each leader downloaded an XML file with the member list. The app saved the attendance as a plain Excel file. | It replaced the paper list of version 0. | The member list was often out of date on the devices of the leaders. Sharing the attendance was slow: a leader took a screenshot of the Excel file and sent it in the WhatsApp group. |
| 2       | Nuxt, Nuxt UI, Supabase and Vercel. Built with Claude Code, without skills and plugins.                                           | Shared data behind a login.              | It is hard to see which cubs were absent for a long time. The leaders only notice it by memory: "Where was X for the last three weeks?"                                               |
| 3       | Angular and Spartan NG, with an API contract in MSW. Built with Claude Code and MCP servers.                                      | See below.                               | See the [roadmap](roadmap.md).                                                                                                                                                        |

## Why version 3

- **The user problem leads.** The leaders must see which cubs need attention, without their
  memory. Reliable attendance data is the base for that. Version 3 starts with that base (see
  [ADR-0001](adr/0001-limit-the-first-version-to-taking-attendance.md)).
- **Version 2 was a good prototype.** It was fast to build, and it gave feedback from other
  leaders. For a prototype, that stack was the correct choice.
- **Version 3 starts with good foundations.** Foundations are tests, conventions, documented
  choices and privacy. They are more important than the number of features.
- **Version 2 had vendor lock-in on three layers:**
  - UI: Nuxt UI. Spartan NG copies the components into the project, so the project owns them.
  - Backend: Supabase (login, database rules and realtime). A move to a different backend means a
    rebuild of a large part. Version 3 defines the API contract first (see
    [ADR-0002](adr/0002-mock-the-api-with-msw.md)), so the backend choice stays open.
  - Hosting: Vercel. The problem is the paid features and the costs of the platform, not Nuxt.
- **Costs grow with use** on Supabase and Vercel. A volunteer group needs predictable costs.
- **Version 2 had few clear conventions.** Nuxt has folder conventions, but little guidance on
  architecture. Angular is opinionated, with an official style guide.
- **The AI tools changed.** MCP servers and skills were not mature when version 2 was built.
  Version 3 uses Claude Code as an agent with guardrails: conventions, MCP servers, a fixed plan,
  tests first and a human review.
