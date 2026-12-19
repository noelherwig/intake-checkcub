Feature: Member list
  A leader opens the app and sees the cubs of the group.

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

  @smoke
  Scenario: A leader sees the cubs from the mock API of the build
    Given the app uses the mock API of the build
    When the leader opens the app
    Then the leader sees a list of cubs
    And the page has no accessibility violations
