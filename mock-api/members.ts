import type { Member } from '../src/app/features/attendance/member';

/**
 * The fixed member list of the mock API. The names are fictional. The repository must not
 * contain data about real children (ADR-0001). The API sends the members in alphabetical order
 * of their names, so this list has that order too.
 */
export const members: readonly Member[] = [
  { id: 'cub-11', name: 'Bram Hendriks' },
  { id: 'cub-03', name: 'Daan Smit' },
  { id: 'cub-16', name: 'Evi Dijkstra' },
  { id: 'cub-10', name: 'Fenna Peters' },
  { id: 'cub-05', name: 'Finn de Boer' },
  { id: 'cub-12', name: 'Isa van Leeuwen' },
  { id: 'cub-09', name: 'Jesse Vos' },
  { id: 'cub-18', name: 'Julia de Graaf' },
  { id: 'cub-04', name: 'Lotte Meijer' },
  { id: 'cub-07', name: 'Luuk de Groot' },
  { id: 'cub-13', name: 'Mees Dekker' },
  { id: 'cub-06', name: 'Mila Mulder' },
  { id: 'cub-02', name: 'Noor Visser' },
  { id: 'cub-17', name: 'Ravi Smits' },
  { id: 'cub-14', name: 'Saar Brouwer' },
  { id: 'cub-01', name: 'Sam Bakker' },
  { id: 'cub-15', name: 'Thijs de Wit' },
  { id: 'cub-08', name: 'Yara Bos' },
];
