import { catchError, map, type Observable, of, startWith } from 'rxjs';

/** The status of the autosave. The sheet shows no status before the first save. */
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'failed';

/**
 * Converts one save request to the statuses that the sheet shows. A failed save gives the status
 * `failed` and completes, so the autosave can start a new save after it.
 *
 * @param saveRequest The save request. It emits or completes when the API has saved the data.
 * @returns The status `saving`, and then `saved` or `failed`.
 */
export function toSaveStatus(saveRequest: Observable<unknown>): Observable<SaveStatus> {
  return saveRequest.pipe(
    map((): SaveStatus => 'saved'),
    catchError(() => of<SaveStatus>('failed')),
    startWith<SaveStatus>('saving'),
  );
}
