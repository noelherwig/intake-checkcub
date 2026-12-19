import { TestBed } from '@angular/core/testing';
import { NEVER, type Observable, of, Subject, throwError } from 'rxjs';
import { AttendanceApi } from './attendance-api';
import { AttendanceAutosave } from './attendance-autosave';

const FRIDAY_11_DECEMBER_2026 = new Date(2026, 11, 11);

const FRIDAY_4_DECEMBER_2026 = new Date(2026, 11, 4);

const FAILED_SAVE_RESULT = throwError(() => new Error('The save failed'));

describe('AttendanceAutosave', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Pause', () => {
    it('should not save directly after a change', () => {
      const { autosave, saveAttendanceSpy } = createAutosave();

      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-a']));

      expect(saveAttendanceSpy).not.toHaveBeenCalled();
    });

    it('should save the full attendance after the pause', () => {
      const { autosave, saveAttendanceSpy } = createAutosave();

      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-b', 'member-a']));
      vi.runOnlyPendingTimers();

      expect(saveAttendanceSpy).toHaveBeenCalledExactlyOnceWith(FRIDAY_11_DECEMBER_2026, {
        presentMemberIds: ['member-b', 'member-a'],
      });
    });

    it('should save one time after fast changes of one meeting', () => {
      const { autosave, saveAttendanceSpy } = createAutosave();

      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-a']));
      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-a', 'member-b']));
      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-b']));
      vi.runOnlyPendingTimers();

      expect(saveAttendanceSpy).toHaveBeenCalledExactlyOnceWith(FRIDAY_11_DECEMBER_2026, {
        presentMemberIds: ['member-b'],
      });
    });

    it('should save each meeting when a different meeting changes in the pause', () => {
      const { autosave, saveAttendanceSpy } = createAutosave();

      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-a']));
      autosave.saveLater(FRIDAY_4_DECEMBER_2026, new Set(['member-b']));
      vi.runOnlyPendingTimers();

      expect(saveAttendanceSpy).toHaveBeenCalledTimes(2);
      expect(saveAttendanceSpy).toHaveBeenCalledWith(FRIDAY_11_DECEMBER_2026, {
        presentMemberIds: ['member-a'],
      });
      expect(saveAttendanceSpy).toHaveBeenCalledWith(FRIDAY_4_DECEMBER_2026, {
        presentMemberIds: ['member-b'],
      });
    });
  });

  describe('Save status', () => {
    it('should give no status before the first save', () => {
      const { autosave } = createAutosave();

      const saveStatus = autosave.getSaveStatus(FRIDAY_11_DECEMBER_2026);

      expect(saveStatus).toBe('idle');
    });

    it('should give the saving status while the save runs', () => {
      const { autosave } = createAutosave(NEVER);

      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-a']));
      vi.runOnlyPendingTimers();

      expect(autosave.getSaveStatus(FRIDAY_11_DECEMBER_2026)).toBe('saving');
    });

    it('should give the saved status after the save', () => {
      const saveResult = new Subject<null>();
      const { autosave } = createAutosave(saveResult);
      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-a']));
      vi.runOnlyPendingTimers();

      saveResult.next(null);
      saveResult.complete();

      expect(autosave.getSaveStatus(FRIDAY_11_DECEMBER_2026)).toBe('saved');
    });

    it('should give no status for a meeting when a different meeting is saved', () => {
      const { autosave } = createAutosave();
      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-a']));
      vi.runOnlyPendingTimers();

      const saveStatus = autosave.getSaveStatus(FRIDAY_4_DECEMBER_2026);

      expect(saveStatus).toBe('idle');
    });

    it('should give the saving status of a different meeting', () => {
      const { autosave } = createAutosave(NEVER);
      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-a']));
      vi.runOnlyPendingTimers();

      const saveStatus = autosave.getSaveStatus(FRIDAY_4_DECEMBER_2026);

      expect(saveStatus).toBe('saving');
    });
  });

  describe('Failed save', () => {
    it('should give the failed status when the API returns an error', () => {
      const { autosave } = createAutosave(FAILED_SAVE_RESULT);

      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-a']));
      vi.runOnlyPendingTimers();

      expect(autosave.getSaveStatus(FRIDAY_11_DECEMBER_2026)).toBe('failed');
    });

    it('should give the failed status of a different meeting', () => {
      const { autosave } = createAutosave(FAILED_SAVE_RESULT);
      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-a']));
      vi.runOnlyPendingTimers();

      const saveStatus = autosave.getSaveStatus(FRIDAY_4_DECEMBER_2026);

      expect(saveStatus).toBe('failed');
    });

    it('should send the failed save again at once with its own meeting date', () => {
      const { autosave, saveAttendanceSpy } = createAutosave(FAILED_SAVE_RESULT);
      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-a']));
      vi.runOnlyPendingTimers();
      saveAttendanceSpy.mockReturnValue(of(null));

      autosave.retry();

      expect(saveAttendanceSpy).toHaveBeenCalledTimes(2);
      expect(saveAttendanceSpy).toHaveBeenLastCalledWith(FRIDAY_11_DECEMBER_2026, {
        presentMemberIds: ['member-a'],
      });
      expect(autosave.getSaveStatus(FRIDAY_11_DECEMBER_2026)).toBe('saved');
    });

    it('should not save after a retry without an earlier save', () => {
      const { autosave, saveAttendanceSpy } = createAutosave();

      autosave.retry();

      expect(saveAttendanceSpy).not.toHaveBeenCalled();
    });

    it('should save a new change after a failed save', () => {
      const { autosave, saveAttendanceSpy } = createAutosave(FAILED_SAVE_RESULT);
      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-a']));
      vi.runOnlyPendingTimers();
      saveAttendanceSpy.mockReturnValue(of(null));

      autosave.saveLater(FRIDAY_11_DECEMBER_2026, new Set(['member-a', 'member-b']));
      vi.runOnlyPendingTimers();

      expect(saveAttendanceSpy).toHaveBeenLastCalledWith(FRIDAY_11_DECEMBER_2026, {
        presentMemberIds: ['member-a', 'member-b'],
      });
      expect(autosave.getSaveStatus(FRIDAY_11_DECEMBER_2026)).toBe('saved');
    });
  });
});

function createAutosave(saveResult: Observable<null> = of(null)) {
  const saveAttendanceSpy = vi.fn<AttendanceApi['saveAttendance']>(() => saveResult);
  const fakeAttendanceApi: Pick<AttendanceApi, 'saveAttendance'> = {
    saveAttendance: saveAttendanceSpy,
  };
  TestBed.configureTestingModule({
    providers: [AttendanceAutosave, { provide: AttendanceApi, useValue: fakeAttendanceApi }],
  });
  return { autosave: TestBed.inject(AttendanceAutosave), saveAttendanceSpy };
}
