import type { Member } from '../src/app/features/attendance/member.types';

/**
 * The fixed member list of the mock API. The names are fictional. The repository must not
 * contain data about real children (ADR-0001).
 */
export const members: readonly Member[] = [
  { id: 'cub-01', name: 'Sam Bakker' },
  { id: 'cub-02', name: 'Noor Visser' },
  { id: 'cub-03', name: 'Daan Smit' },
  { id: 'cub-04', name: 'Lotte Meijer' },
  { id: 'cub-05', name: 'Finn de Boer' },
  { id: 'cub-06', name: 'Mila Mulder' },
  { id: 'cub-07', name: 'Luuk de Groot' },
  { id: 'cub-08', name: 'Yara Bos' },
  { id: 'cub-09', name: 'Jesse Vos' },
  { id: 'cub-10', name: 'Fenna Peters' },
  { id: 'cub-11', name: 'Bram Hendriks' },
  { id: 'cub-12', name: 'Isa van Leeuwen' },
  { id: 'cub-13', name: 'Mees Dekker' },
  { id: 'cub-14', name: 'Saar Brouwer' },
  { id: 'cub-15', name: 'Thijs de Wit' },
  { id: 'cub-16', name: 'Evi Dijkstra' },
  { id: 'cub-17', name: 'Ravi Smits' },
  { id: 'cub-18', name: 'Julia de Graaf' },
];
