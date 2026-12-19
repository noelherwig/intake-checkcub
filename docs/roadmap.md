# Roadmap

This file lists the work that is out of scope for this assignment. Each item tells what we
would do with more time, and why we did not do it now.

The scope of this version is one feature: a leader takes the attendance for a Friday.

| Improvement         | What we would do                                                                                      | Why it is not in this version                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Absence warning     | Show the members who were absent three Fridays in a row.                                              | It is a second feature. It needs reliable attendance data first. It is the next step after this version.                  |
| Overview per member | Show per member the number of Fridays present and the current absence streak.                         | It is a second feature. It also needs the attendance data first.                                                          |
| Real backend        | Build the API with Django and a database. Keep the same contract as the MSW handlers.                 | A full backend takes too much time. MSW lets the app use real HTTP calls without a server.                                |
| Shared data         | Store the attendance on a server, so all leaders see the same data on all devices.                    | MSW keeps the data in the browser. Each device has its own data.                                                          |
| Member management   | Let a leader add, change and remove members in the app.                                               | It is a second feature next to attendance. The app uses a fixed list of fictional members.                                |
| Member import       | Let a leader import the member list from a CSV or XML file.                                           | It is a second feature, with parsing, validation and error messages.                                                      |
| Excused status      | Add the status "excused" (afgemeld) next to present and absent.                                       | Present and absent are enough for the first version. One tap per member keeps the screen simple.                          |
| Absence note        | Let a leader add a short reason, such as "sick" or "on holiday".                                      | It adds data and UI. It is only useful after the excused status exists.                                                   |
| First meeting       | Disable "Previous meeting" on the first meeting of the group.                                         | The app has no list of meetings. The leader can go back without a limit (ADR-0011).                                       |
| Other meeting days  | Support camps, extra meetings and cancelled Fridays with a list of meetings from the API.             | The group meets on Fridays. A list of meetings adds a second concept next to attendance.                                  |
| Login and roles     | Add a login with roles, such as leader and admin.                                                     | The demo has one type of user. A login adds a second feature and a backend.                                               |
| Dutch UI            | Translate the UI to Dutch with Angular i18n. The leaders in the group speak Dutch.                    | One language keeps the first version small. The UI text is in English for now.                                            |
| Offline draft       | Keep unsaved changes on the device and send them when the network is back.                            | A failed save shows a retry status. Offline sync adds a lot of state.                                                     |
| Design system       | Review, test and document the UI components one time in a design system. Apps use it as a dependency. | A design system is a separate product. This project accepts the generated Spartan components without a review (ADR-0009). |
