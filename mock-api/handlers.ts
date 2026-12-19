import { http, HttpResponse } from 'msw';
import { members } from './members';

/**
 * The request handlers of the mock API. They define the API contract. A real backend implements
 * the same contract later (ADR-0002). The "*" prefix matches each base path, for example
 * "/pages/" on GitHub Pages. `GET api/members` sends the members in alphabetical order of their
 * names.
 */
export const handlers = [http.get('*/api/members', () => HttpResponse.json(members))];
