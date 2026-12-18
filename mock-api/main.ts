import { startMockApi } from './browser';

// The build starts here, not in src/main.ts. The mock API starts first. Then the real app starts.
// Angular also starts when the mock API fails. The app then shows its error state.
startMockApi(document)
  .catch((error: unknown) => {
    console.error('The mock API did not start.', error);
  })
  .then(() => import('../src/main'))
  .catch((error: unknown) => {
    console.error(error);
  });
