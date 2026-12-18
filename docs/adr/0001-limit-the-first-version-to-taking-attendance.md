---
status: accepted
date: 2026-12-18
decision-makers: Noël Herwig
---

# Limit the first version to taking attendance

## Context and Problem Statement

Checkcub is an attendance app for a scout cub group. The group meets every Friday. The app is the
coding assignment for \<REDACTED> (see [the brief](../brief.md)). The brief says that one good feature
is better than five half features.

An earlier plan for this app had attendance, an absence rule, a Django backend and an AI agent.
That plan stayed in the planning phase. No code was written for it. The scope was too large for the
time.

## Decision Drivers

- The brief asks for one feature that works well.
- The time for the assignment is limited.
- The repository is shared with \<REDACTED>, so it must not contain data about real children.
- The project must show that each omission is a decision.

## Considered Options

- Taking attendance
- Spotting absences (for example three absent Fridays in a row)
- Both features, each with less depth

## Decision Outcome

Chosen option: "Taking attendance", because a leader needs it every Friday, and the other features
depend on its data.

The first version has these limits:

| Topic           | Decision                                                  |
| --------------- | --------------------------------------------------------- |
| Members         | A fixed list of fictional cubs. The app cannot change it. |
| Status per cub  | Present or absent.                                        |
| Dates           | Fridays only. The app opens on the latest Friday.         |
| Earlier Fridays | A leader can open and change them.                        |
| Summary         | One line at the top, for example "12 of 18 present".      |
| Login           | None. Each user is a leader.                              |
| UI language     | English.                                                  |
| Offline         | Not supported. A failed save shows a retry status.        |

The [roadmap](../roadmap.md) lists each omitted item, with the reason.

### Consequences

- Good, because all the time goes to one feature, with tests and documentation.
- Good, because the data model stays small and easy to explain.
- Bad, because the app does not warn about absences yet. That is the next step on the roadmap.
- Bad, because the fixed member list does not match a real group.

## Pros and Cons of the Options

### Taking attendance

- Good, because a leader uses it every Friday.
- Good, because the other features need this data.
- Bad, because it is less visible than a warning feature.

### Spotting absences

- Good, because it gives the leader direct value.
- Bad, because it needs attendance data first. Without the first feature, the data is only demo
  data.

### Both features, each with less depth

- Good, because the demo shows more.
- Bad, because the earlier plan shows that this scope is too large for the time.
- Bad, because the brief prefers one good feature.
