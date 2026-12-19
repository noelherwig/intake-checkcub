import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { NOW } from '@core/clock/clock-tokens';
import { meetingDateResolver } from './meeting-date-resolver';

const TUESDAY_15_DECEMBER_2026 = new Date(2026, 11, 15, 19, 30);

describe('meetingDateResolver', () => {
  describe('Valid meeting date', () => {
    it('should give the meeting date of the URL', async () => {
      const router = setUpRouter();

      await router.navigateByUrl('/attendance/2026-12-04');

      expect(router.url).toBe('/attendance/2026-12-04');
      expect(router.routerState.snapshot.root.firstChild?.data).toEqual({
        meetingDate: new Date(2026, 11, 4),
      });
    });
  });

  describe('Invalid meeting date', () => {
    it('should redirect a day that is not a meeting day to the latest meeting', async () => {
      const router = setUpRouter();

      await router.navigateByUrl('/attendance/2026-12-08');

      expect(router.url).toBe('/attendance/2026-12-11');
    });

    it('should redirect a meeting day in the future to the latest meeting', async () => {
      const router = setUpRouter();

      await router.navigateByUrl('/attendance/2026-12-18');

      expect(router.url).toBe('/attendance/2026-12-11');
    });

    it('should redirect text that is not a date to the latest meeting', async () => {
      const router = setUpRouter();

      await router.navigateByUrl('/attendance/latest');

      expect(router.url).toBe('/attendance/2026-12-11');
    });

    it('should redirect a route without a meeting date to the latest meeting', async () => {
      const router = setUpRouter();

      await router.navigateByUrl('/attendance');

      expect(router.url).toBe('/attendance/2026-12-11');
    });
  });
});

function setUpRouter() {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        {
          path: 'attendance/:meetingDate',
          resolve: { meetingDate: meetingDateResolver },
          children: [],
        },
        { path: 'attendance', resolve: { meetingDate: meetingDateResolver }, children: [] },
      ]),
      { provide: NOW, useValue: () => TUESDAY_15_DECEMBER_2026 },
    ],
  });
  return TestBed.inject(Router);
}
