/** The attendance of one meeting: which members are present. */
export interface Attendance {
  /** The ids of the members that are present. A member that is not in the list is absent. */
  presentMemberIds: string[];
}
