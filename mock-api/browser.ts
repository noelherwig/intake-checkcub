import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

/**
 * Starts the mock API in the browser. The service worker file comes from the base href, so the
 * mock API works locally and under each GitHub Pages path.
 *
 * @param appDocument The document of the app. Its base URI gives the path of the worker file.
 * @returns A promise that resolves when the worker is active.
 */
export async function startMockApi(appDocument: Document): Promise<void> {
  await setupWorker(...handlers).start({
    serviceWorker: { url: new URL('mockServiceWorker.js', appDocument.baseURI).pathname },
    onUnhandledFrame: 'bypass',
    quiet: true,
  });
}
