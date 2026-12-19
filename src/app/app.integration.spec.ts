import { render, screen } from '@testing-library/angular';
import { apiWorker } from '@testing/api-worker';
import { http, HttpResponse } from 'msw';
import { App } from './app';
import { appConfig } from './app.config';

const NO_SAVED_ATTENDANCE = { presentMemberIds: [] };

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

  it('should show the not-found page for an unknown route', async () => {
    await renderApp('/does-not-exist');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

async function renderApp(url: string) {
  const renderResult = await render(App, { providers: appConfig.providers });
  await renderResult.navigate(url);
  return renderResult;
}
