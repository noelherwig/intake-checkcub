Feature: Take the attendance
  A leader opens the app on the latest Friday. The leader taps each member to mark the member as
  present or absent. A summary line shows how many members are present.

  Scenario: A leader sees the members
    Given the API has 18 members
    When the leader opens the app
    Then the leader sees the names of the 18 members
    And the page has no accessibility violations

  Scenario: The member list does not load
    Given the API returns an error for the members
    When the leader opens the app
    Then the leader sees an error message
    And the page has no accessibility violations

  Scenario: The app opens on the latest Friday
    Given today is Tuesday 15 December 2026
    And the API has 18 members
    When the leader opens the app
    Then the leader sees the attendance for Friday 11 December 2026
    And the page has no accessibility violations

  Scenario: A leader marks a member as present
    Given all members are absent
    When the leader taps a member
    Then the member is present
    And the summary shows "1 of 18 present"
    And the page has no accessibility violations

  Scenario: A leader corrects a mistake
    Given a member is present
    When the leader taps the member
    Then the member is absent
    And the page has no accessibility violations

  @smoke
  Scenario: A leader sees the members from the mock API of the build
    Given the app uses the mock API of the build
    When the leader opens the app
    Then the leader sees a list of members
    And the page has no accessibility violations
