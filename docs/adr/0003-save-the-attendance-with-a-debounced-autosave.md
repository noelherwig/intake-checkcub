---
status: accepted
date: 2026-12-18
decision-makers: Noël Herwig
---

# Save the attendance with a debounced autosave

## Context and Problem Statement

A leader takes the attendance on a phone, while the cubs arrive and parents talk to the leader.
The leader often stops halfway and puts the phone away. The app must not lose the attendance when
the leader forgets to save.

## Decision Drivers

- A leader must not lose data because of a forgotten save action.
- The API must stay simple.
- The UI must show clearly if the save is successful.
- A slow or unstable network must not cause wrong data.

## Considered Options

- A save button
- A save request for each tap
- A debounced autosave of the full Friday

## Decision Outcome

Chosen option: "A debounced autosave of the full Friday", because the leader cannot forget to save,
and the API stays as simple as with a save button.

The flow:

1. A tap changes the status of the cub on the screen immediately.
2. After a short pause without taps, the app sends the full list of that Friday:
   `PUT /api/attendance/{date}`.
3. A status line shows "Saving…", "Saved" or "Save failed, try again".

Each request contains the full state of the Friday. The last request wins, so the order of the
requests does not cause conflicts.

The length of the pause is open. A roll call is slow, because the leader calls each name and waits
for an answer. We choose the value after a test with a real roll call. The value is one constant in
the code, so a change is easy.

### Consequences

- Good, because the leader cannot lose data through a forgotten save action.
- Good, because the app does not need a warning when the leader leaves the page.
- Good, because there is one endpoint with one simple rule: replace the full Friday.
- Good, because the debounce, the status and the retry are small units that are easy to test.
- Bad, because the app sends more requests than with a save button.
- Bad, because the change on the screen comes before the save. A failed save must be visible.

## Pros and Cons of the Options

### A save button

- Good, because there is a clear moment when the attendance is done.
- Bad, because the leader can forget to press the button.
- Bad, because the app needs a warning for unsaved changes.

### A save request for each tap

- Good, because each change is saved immediately.
- Bad, because each row needs its own loading and error state.
- Bad, because the order of the requests can cause wrong data on a slow network.

### A debounced autosave of the full Friday

- Good, because it combines the safety of autosave with the simple API of a save button.
- Bad, because the pause means that the last tap is saved a bit later.
