import { type Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { NOW } from '@core/clock/clock-tokens';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { apiWorker } from '@testing/api-worker';
import { http, HttpResponse } from 'msw';
import { App } from './app';
import { appConfig } from './app.config';

const NO_SAVED_ATTENDANCE = { presentMemberIds: [] };

/** A clock on Tuesday 15 December 2026. The latest meeting is then Friday 11 December 2026. */
const FIXED_CLOCK: Provider = { provide: NOW, useValue: () => new Date(2026, 11, 15, 19, 30) };

// Integration tests: the real app with its real providers and router. The tests run in a real
// browser (Vitest browser mode). Each test sets its own API handlers.

describe('App routes', () => {
  it('should show the members from the API on the attendance page at the root URL', async () => {
    apiWorker.use(
      http.get('*/api/members', () =>
        HttpResponse.json([
          { id: 'member-a', name: 'Ada Example' },
          { id: 'member-b', name: 'Ben Example' },
        ]),
      ),
      http.get('*/api/attendance/:date', () => HttpResponse.json(NO_SAVED_ATTENDANCE)),
    );

    await renderApp('/');

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Attendance');
    expect(await screen.findByText('Ada Example')).toBeInTheDocument();
    expect(screen.getByText('Ben Example')).toBeInTheDocument();
  });

  it('should load the members again when the user comes back to the attendance page after an error', async () => {
    apiWorker.use(
      http.get('*/api/members', () => HttpResponse.json([{ id: 'member-a', name: 'Ada Example' }])),
      http.get('*/api/attendance/:date', () => HttpResponse.json(NO_SAVED_ATTENDANCE)),
    );
    apiWorker.use(
      http.get('*/api/members', () => new HttpResponse(null, { status: 500 }), { once: true }),
    );
    const renderResult = await renderApp('/');
    await screen.findByRole('alert');
    await renderResult.navigate('/does-not-exist');
    await screen.findByRole('heading', { name: 'Page not found' });

    await renderResult.navigate('/');

    expect(await screen.findByText('Ada Example')).toBeInTheDocument();
  });

  it('should open the attendance of the latest meeting at the root URL', async () => {
    apiWorker.use(
      http.get('*/api/members', () => HttpResponse.json([])),
      http.get('*/api/attendance/:date', () => HttpResponse.json(NO_SAVED_ATTENDANCE)),
    );

    await renderApp('/', FIXED_CLOCK);

    expect(await screen.findByText('Friday 11 December 2026')).toBeInTheDocument();
    expect(TestBed.inject(Router).url).toBe('/attendance/2026-12-11');
  });

  it('should open the previous meeting with its saved attendance from the previous meeting link', async () => {
    const user = userEvent.setup();
    apiWorker.use(
      http.get('*/api/members', () =>
        HttpResponse.json([
          { id: 'member-a', name: 'Ada Example' },
          { id: 'member-b', name: 'Ben Example' },
        ]),
      ),
      http.get('*/api/attendance/2026-12-11', () => HttpResponse.json(NO_SAVED_ATTENDANCE)),
      http.get('*/api/attendance/2026-12-04', () =>
        HttpResponse.json({ presentMemberIds: ['member-b'] }),
      ),
    );
    await renderApp('/attendance/2026-12-11', FIXED_CLOCK);

    await user.click(await screen.findByRole('link', { name: 'Previous meeting' }));

    expect(await screen.findByText('Friday 4 December 2026')).toBeInTheDocument();
    expect(
      await screen.findByRole('button', { name: 'Ben Example', pressed: true }),
    ).toBeInTheDocument();
    expect(TestBed.inject(Router).url).toBe('/attendance/2026-12-04');
  });

  it('should show the not-found page for an unknown route', async () => {
    await renderApp('/does-not-exist');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

async function renderApp(url: string, ...extraProviders: Provider[]) {
  const renderResult = await render(App, {
    providers: [...appConfig.providers, ...extraProviders],
  });
  await renderResult.navigate(url);
  return renderResult;
}
