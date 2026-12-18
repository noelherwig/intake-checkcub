/** A cub in the member list. The API sends this shape for each member. */
export interface Member {
  /** The unique id of the cub, for example "cub-01". */
  id: string;
  /** The name of the cub, as the leader sees it in the list. */
  name: string;
}
