import { startMockApi } from './browser';

/**
 * The longest time that Angular waits for the mock API. A normal start takes less than one second.
 * Msw has no timeout of its own, so a worker that does not answer would keep the page blank.
 */
const MOCK_API_START_TIMEOUT_MS = 5000;

// The build starts here, not in src/main.ts. The mock API starts first. Then the real app starts.
// Angular also starts when the mock API fails or does not start in time. The app then shows its
// error state.
Promise.race([
  startMockApi(document),
  new Promise<never>((_resolve, reject) => {
    setTimeout(() => {
      reject(new Error(`The mock API did not start in ${String(MOCK_API_START_TIMEOUT_MS)} ms.`));
    }, MOCK_API_START_TIMEOUT_MS);
  }),
])
  .catch((error: unknown) => {
    console.error('The mock API did not start.', error);
  })
  .then(() => import('../src/main'))
  .catch((error: unknown) => {
    console.error(error);
  });
