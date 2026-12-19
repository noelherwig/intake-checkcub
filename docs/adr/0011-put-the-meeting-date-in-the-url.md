---
status: accepted
date: 2026-12-19
decision-makers: Noël Herwig
---

# Put the meeting date in the URL

## Context and Problem Statement

A leader must open and change the attendance of an earlier meeting (ADR-0001). The app showed only
the latest meeting. Where does the app keep the meeting that the leader sees? How does the leader
go to a different meeting?

## Decision Drivers

- A leader can share or bookmark the attendance of one meeting.
- The back button of the browser goes to the meeting before.
- A page does not inject, store or load data (ADR-0010).
- A pending autosave does not lose taps when the leader opens a different meeting (ADR-0003).
- A change of the meeting day changes only `MEETING_WEEKDAY`.

## Considered Options

- A route parameter: `/attendance/2026-12-04`
- A query parameter: `/?date=2026-12-04`
- The meeting date in a service, without a change of the URL

## Decision Outcome

Chosen option: "A route parameter", because the URL then names one meeting. The browser history,
a bookmark and a shared link work without extra code.

| Topic              | Decision                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| Routes             | `/` redirects to `/attendance/latest`. `attendance/:meetingDate` loads the attendance page.                  |
| Invalid date       | `meetingDateResolver` redirects each date that is not a meeting date to the latest meeting.                  |
| Meeting date       | A meeting date has the meeting weekday and is not after the latest meeting.                                  |
| Earliest meeting   | None. A list of meetings from the API sets it later (roadmap).                                               |
| Previous and next  | Links, not buttons, because they change the URL.                                                             |
| Next on the latest | A disabled link without a target, with `role="link"` and `aria-disabled="true"`. It keeps its place.         |
| Autosave           | Each meeting has its own pause. A change of a different meeting does not cancel a pending save.              |
| Failed save        | The failed status stays visible on a different meeting. "Try again" sends the failed save with its own date. |

All meetings use one route, so Angular keeps the attendance sheet when the leader opens a
different meeting. The autosave then keeps its pending saves.

### Consequences

- Good, because the back button, a bookmark and a shared link open the correct meeting.
- Good, because the page gets the date as an input and stays thin.
- Good, because the links work without code that navigates.
- Bad, because `/` changes to `/attendance/<date>` in the address bar.
- Bad, because the leader can go back without a limit, also to dates before the group started.

## Pros and Cons of the Options

### A route parameter

- Good, because each meeting has its own URL.
- Good, because the router resolves and checks the date before the page shows.
- Bad, because an old link with a date that is not a meeting date needs a redirect.

### A query parameter

- Good, because `/` stays the address of the app.
- Bad, because a query parameter is optional. Each component must handle a missing date.
- Bad, because the resolver of the route does not run again for a change of a query parameter by
  default.

### The meeting date in a service

- Good, because the URL stays simple.
- Bad, because a reload opens the latest meeting again.
- Bad, because the back button, a bookmark and a shared link do not work.
- Bad, because a page or a feature must store the date in a service.
