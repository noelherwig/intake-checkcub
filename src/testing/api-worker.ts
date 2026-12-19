import { setupWorker } from 'msw/browser';

/**
 * The service worker for the integration tests. It starts without handlers. Each test adds its
 * own handlers and data with `apiWorker.use()`. Tests do not use the mock API in `mock-api/`.
 */
export const apiWorker = setupWorker();
