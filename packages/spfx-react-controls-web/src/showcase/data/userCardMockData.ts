import type { Presence, User } from '@microsoft/microsoft-graph-types';

/**
 * Deterministic mock directory used by the UserCard / StackedUsers showcases.
 *
 * `UserCard` accepts a `user` prop that bypasses Microsoft Graph entirely, so
 * these records drive the real component with no tenant, no token and no
 * network request.
 */
export interface IMockUser extends Partial<User> {
  id: string;
  displayName: string;
  mail: string;
  userPrincipalName: string;
  jobTitle: string;
  department: string;
  officeLocation: string;
  userPhoto: string;
  presence: Presence;
}

const FIRST_NAMES = [
  'Avery', 'Jordan', 'Riley', 'Casey', 'Morgan', 'Quinn', 'Rowan', 'Sage',
  'Emerson', 'Finley', 'Harper', 'Indigo', 'Kai', 'Lennox', 'Marlow', 'Noor',
  'Oakley', 'Parker', 'Reese', 'Skyler', 'Tatum', 'Wren', 'Zion', 'Blake',
];

const LAST_NAMES = [
  'Almeida', 'Bennett', 'Cardoso', 'Duarte', 'Ellis', 'Ferreira', 'Gomes',
  'Hughes', 'Ibrahim', 'Jensen', 'Kowalski', 'Lopes', 'Mendes', 'Novak',
  'Oliveira', 'Pereira', 'Quaresma', 'Ribeiro', 'Silva', 'Teixeira',
];

const JOB_TITLES = [
  'Principal Engineer',
  'Product Designer',
  'Program Manager',
  'Data Scientist',
  'Solutions Architect',
  'Support Engineer',
  'Technical Writer',
  'Security Analyst',
];

const DEPARTMENTS = [
  'Engineering',
  'Design',
  'Product',
  'Data Platform',
  'Customer Success',
  'Security',
];

const OFFICES = ['Lisbon', 'Porto', 'London', 'Remote', 'Seattle', 'Amsterdam'];

const AVAILABILITIES = ['available', 'busy', 'away', 'doNotDisturb', 'offline'] as const;

const ACTIVITIES = [
  'Available',
  'InAMeeting',
  'InACall',
  'Away',
  'Presenting',
  'OffWork',
] as const;

const toInitials = (displayName: string): string =>
  displayName
    .split(' ')
    .filter((part) => part.length > 0)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

const buildUser = (index: number): IMockUser => {
  const first = FIRST_NAMES[index % FIRST_NAMES.length];
  const last = LAST_NAMES[index % LAST_NAMES.length];
  const displayName = `${first} ${last}`;
  const mail = `${first.toLowerCase()}.${last.toLowerCase()}@contoso.com`;

  return {
    id: `mock-user-${String(index + 1).padStart(2, '0')}`,
    displayName,
    mail,
    userPrincipalName: mail,
    jobTitle: JOB_TITLES[index % JOB_TITLES.length],
    department: DEPARTMENTS[index % DEPARTMENTS.length],
    officeLocation: OFFICES[index % OFFICES.length],
    userPhoto: '',
    presence: {
      id: `mock-user-${String(index + 1).padStart(2, '0')}`,
      availability: AVAILABILITIES[index % AVAILABILITIES.length],
      activity: ACTIVITIES[index % ACTIVITIES.length],
    },
  };
};

/** 24 deterministic mock users. */
export const MOCK_USERS: IMockUser[] = Array.from({ length: 24 }, (_, index) =>
  buildUser(index),
);

/** The user rendered by the single-card examples. */
export const MOCK_PRIMARY_USER: IMockUser = MOCK_USERS[0];

/** A small team used by the StackedUsers examples. */
export const MOCK_TEAM: IMockUser[] = MOCK_USERS.slice(0, 4);

/** A larger group used to demonstrate the overflow popover. */
export const MOCK_LARGE_TEAM: IMockUser[] = MOCK_USERS.slice(0, 12);

/** Initials helper re-exported for the showcase copy. */
export const getInitials = toInitials;
