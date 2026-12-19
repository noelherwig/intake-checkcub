/** The attendance of one meeting. The API sends and receives this shape for each meeting date. */
export interface Attendance {
  /** The ids of the cubs that are present. A cub that is not in the list is absent. */
  presentMemberIds: string[];
}
