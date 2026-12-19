/** A member of the group. The leader takes the attendance of each member. */
export interface Member {
  /** The unique id of the member, for example "member-01". */
  id: string;
  /** The name of the member, as the leader sees it in the list. */
  name: string;
}
