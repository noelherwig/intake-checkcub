import type { Member } from '../src/app/features/attendance/member';

/**
 * The fixed member list of the mock API. The names are fictional. The repository must not
 * contain data about real children (ADR-0001). The API sends the members in alphabetical order
 * of their names, so this list has that order too.
 */
export const members: readonly Member[] = [
  { id: 'member-11', name: 'Bram Hendriks' },
  { id: 'member-03', name: 'Daan Smit' },
  { id: 'member-16', name: 'Evi Dijkstra' },
  { id: 'member-10', name: 'Fenna Peters' },
  { id: 'member-05', name: 'Finn de Boer' },
  { id: 'member-12', name: 'Isa van Leeuwen' },
  { id: 'member-09', name: 'Jesse Vos' },
  { id: 'member-18', name: 'Julia de Graaf' },
  { id: 'member-04', name: 'Lotte Meijer' },
  { id: 'member-07', name: 'Luuk de Groot' },
  { id: 'member-13', name: 'Mees Dekker' },
  { id: 'member-06', name: 'Mila Mulder' },
  { id: 'member-02', name: 'Noor Visser' },
  { id: 'member-17', name: 'Ravi Smits' },
  { id: 'member-14', name: 'Saar Brouwer' },
  { id: 'member-01', name: 'Sam Bakker' },
  { id: 'member-15', name: 'Thijs de Wit' },
  { id: 'member-08', name: 'Yara Bos' },
];
