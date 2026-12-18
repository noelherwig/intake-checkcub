import '@testing-library/jest-dom/vitest';
import { apiWorker } from './api-worker';

// Each integration test sets its own API handlers. A request without a handler fails the test.
beforeAll(async () => {
  await apiWorker.start({ onUnhandledFrame: 'error', quiet: true });
});

afterEach(() => {
  apiWorker.resetHandlers();
});

afterAll(async () => {
  await apiWorker.stop();
});
