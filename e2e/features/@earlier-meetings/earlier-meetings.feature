Feature: Earlier meetings
  A leader opens and changes the attendance of an earlier meeting. The links "Previous meeting" and
  "Next meeting" go one week back or forward. The URL contains the date of the meeting, so a link
  opens that meeting directly. The app has no meetings in the future.

  Background:
    Given today is Tuesday 15 December 2026

  Scenario: A leader opens the previous meeting
    Given the leader sees the latest meeting
    When the leader selects "Previous meeting"
    Then the leader sees the attendance of the meeting one week earlier
    And the page has no accessibility violations

  Scenario: A leader changes an earlier meeting
    Given the leader opens an earlier meeting
    When the leader marks a member as present
    Then the status shows "Saved"
    And the page has no accessibility violations

  Scenario: No meetings in the future
    Given the leader sees the latest meeting
    Then the "Next meeting" link is disabled
    And the page has no accessibility violations

  Scenario: A direct link to a meeting
    When the leader opens the link of Friday 4 December 2026
    Then the leader sees the attendance for Friday 4 December 2026
    And the page has no accessibility violations
