Feature: Take the attendance
  A leader opens the app on the latest Friday. The leader taps each cub to mark the cub as
  present or absent. A summary line shows how many cubs are present.

  Scenario: A leader sees the cubs
    Given the API has 18 cubs
    When the leader opens the app
    Then the leader sees the names of the 18 cubs
    And the page has no accessibility violations

  Scenario: The member list does not load
    Given the API returns an error for the members
    When the leader opens the app
    Then the leader sees an error message
    And the page has no accessibility violations

  Scenario: The app opens on the latest Friday
    Given today is Tuesday 15 December 2026
    And the API has 18 cubs
    When the leader opens the app
    Then the leader sees the attendance for Friday 11 December 2026
    And the page has no accessibility violations

  Scenario: A leader marks a cub as present
    Given all cubs are absent
    When the leader taps a cub
    Then the cub is present
    And the summary shows "1 of 18 present"
    And the page has no accessibility violations

  Scenario: A leader corrects a mistake
    Given a cub is present
    When the leader taps the cub
    Then the cub is absent
    And the page has no accessibility violations

  @smoke
  Scenario: A leader sees the cubs from the mock API of the build
    Given the app uses the mock API of the build
    When the leader opens the app
    Then the leader sees a list of cubs
    And the page has no accessibility violations
