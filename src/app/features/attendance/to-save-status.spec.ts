import { NEVER, of, throwError, toArray } from 'rxjs';
import { type SaveStatus, toSaveStatus } from './to-save-status';

describe('toSaveStatus', () => {
  it('should give saving and then saved when the save succeeds', () => {
    const saveStatuses: SaveStatus[] = [];

    toSaveStatus(of(null))
      .pipe(toArray())
      .subscribe((statuses) => saveStatuses.push(...statuses));

    expect(saveStatuses).toEqual(['saving', 'saved']);
  });

  it('should give saving and then failed when the save fails', () => {
    const saveStatuses: SaveStatus[] = [];

    toSaveStatus(throwError(() => new Error('The save failed')))
      .pipe(toArray())
      .subscribe((statuses) => saveStatuses.push(...statuses));

    expect(saveStatuses).toEqual(['saving', 'failed']);
  });

  it('should give only saving while the save runs', () => {
    const saveStatuses: SaveStatus[] = [];

    toSaveStatus(NEVER).subscribe((saveStatus) => saveStatuses.push(saveStatus));

    expect(saveStatuses).toEqual(['saving']);
  });

  it('should complete after a failed save, so a later save can start', () => {
    let isComplete = false;

    toSaveStatus(throwError(() => new Error('The save failed'))).subscribe({
      complete: () => (isComplete = true),
    });

    expect(isComplete).toBe(true);
  });
});
