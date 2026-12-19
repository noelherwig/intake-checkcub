Feature: Save the attendance
  The app saves the attendance after a short pause without taps. A status line shows "Saving…",
  "Saved" or "Save failed, try again". After a failed save, the leader can try again. The app loads
  the saved attendance when the leader opens the page again.

  Scenario: The app saves the attendance after a pause
    Given the leader marks 3 members as present
    When the leader stops tapping for a short time
    Then the status shows "Saved"
    And the page has no accessibility violations

  Scenario: The attendance stays after a reload
    Given the app saved 3 members as present
    When the leader reloads the page
    Then the 3 members are present
    And the page has no accessibility violations

  Scenario: Fast taps cause one save
    Given all members are absent
    When the leader taps 5 members quickly
    Then the app sends one save request
    And the page has no accessibility violations

  Scenario: The leader sees a failed save
    Given the API returns an error for the save
    When the leader marks a member as present
    Then the status shows "Save failed, try again"
    And the page has no accessibility violations

  Scenario: The leader tries again
    Given the last save failed
    And the API works again
    When the leader selects "Try again"
    Then the status shows "Saved"
    And the page has no accessibility violations

  Scenario: A slow save
    Given the API is slow
    When the leader marks a member as present
    Then the status shows "Saving…"
    And the page has no accessibility violations
