// Seed data from Confluence "Testing Environment - 'Permissions dev' company"
// (page 5525995632). Read-only snapshot — keep in sync manually.

export type Profile = 'FULL' | 'ASSIGNED' | 'NONE' | 'SPECIAL';

export interface User {
  id: string;
  name: string;
  role?: string;
  profile: Profile;
  managerId?: string;
  inactive?: boolean;
}

export interface Account {
  id: string;
  name: string;
  ownerId: string;
  teamMemberIds: string[];
}

// --- Users -----------------------------------------------------------------
// ids are stable slugs; names match the Confluence page exactly.
export const users: User[] = [
  { id: 'menahel', name: 'Menahel Gadol', role: 'Top admin', profile: 'ASSIGNED' },
  { id: 'shafan', name: 'Shafan Nisyonot', role: 'Assistant to regional mgr', profile: 'ASSIGNED', managerId: 'menahel' },
  { id: 'barvaz', name: 'Barvaz Tzolea', role: 'Super sales rep', profile: 'ASSIGNED', managerId: 'shafan' },
  { id: 'shual', name: 'Shual Vatik', role: 'Assistant to the assistant', profile: 'ASSIGNED', managerId: 'barvaz' },
  { id: 'maor', name: 'Maor Rocky', role: 'Totah AI · Testing Calls', profile: 'SPECIAL', managerId: 'shual' },
  { id: 'kelev', name: 'Kelev Shmira', role: 'Incognito sales rep', profile: 'ASSIGNED', managerId: 'shual' },
  { id: 'nemala', name: 'Nemala Charutza', role: 'Senior seat warmer', profile: 'ASSIGNED', managerId: 'shafan' },
  { id: 'zeev', name: 'Zeev Boded', role: 'Sales Manager', profile: 'ASSIGNED', managerId: 'menahel' },
  { id: 'hatul', name: 'Hatul Basak', role: 'Sales Rep', profile: 'ASSIGNED', managerId: 'zeev' },
  { id: 'para', name: 'Para Kdosha', role: 'Sales manager', profile: 'ASSIGNED', managerId: 'hatul' },
  { id: 'eever', name: 'Eever Legamrei', profile: 'ASSIGNED', managerId: 'menahel' },
  { id: 'engisha', name: 'En Gisha', role: 'No Account Access', profile: 'NONE', managerId: 'menahel' },
  { id: 'gisha', name: 'Gisha Meleaa', role: 'Full Account Access', profile: 'FULL', managerId: 'menahel' },
  { id: 'lokayam', name: 'Lo Kayam', role: 'Full Account Access', profile: 'FULL', inactive: true },
  // Second tree
  { id: 'bdikat', name: 'Bdikat Mishtamshim', profile: 'ASSIGNED' },
  { id: 'bdikat2', name: 'Bdikat Mishtamshim2', role: 'Standard Team Member', profile: 'SPECIAL', managerId: 'bdikat' },
  // No manager
  { id: 'feature', name: 'Feature Kavui', role: 'No Account Access', profile: 'NONE' },
  { id: 'mrbean', name: 'Mr Bean', role: 'Standard Team Member', profile: 'SPECIAL' },
  { id: 'omri', name: 'Omri tavor', role: 'Standard Team Member', profile: 'SPECIAL' },
  { id: 'oved', name: 'Oved Zmani', profile: 'ASSIGNED' },
  { id: 'superadmin', name: 'Super Admin', role: 'Collaborator', profile: 'SPECIAL' },
];

// --- Accounts --------------------------------------------------------------
// owner + team members exactly per the Confluence table. Opportunities omitted.
export const accounts: Account[] = [
  { id: 'pepsi', name: 'Pepsi', ownerId: 'zeev', teamMemberIds: ['hatul'] },
  { id: 'cocacola', name: 'Coca Cola', ownerId: 'hatul', teamMemberIds: ['para'] },
  { id: 'fanta', name: 'Fanta', ownerId: 'para', teamMemberIds: [] },
  { id: 'sababa', name: 'Sababa Holdings', ownerId: 'shafan', teamMemberIds: ['shafan', 'barvaz', 'shual'] },
  { id: 'pollos', name: 'Los Pollos Hermanos', ownerId: 'nemala', teamMemberIds: ['kelev'] },
  { id: 'wayne', name: 'Wayne Enterprises', ownerId: 'barvaz', teamMemberIds: ['hatul'] },
  { id: 'lumon', name: 'Lumon Industries', ownerId: 'shual', teamMemberIds: ['shual', 'kelev'] },
  { id: 'shitat', name: 'Shitat Matzliach Billing', ownerId: 'para', teamMemberIds: ['shual'] },
  { id: 'eizebasa', name: 'Eize Basa Logistics', ownerId: 'shafan', teamMemberIds: ['kelev'] },
  { id: 'kombina', name: 'Kombina inc', ownerId: 'lokayam', teamMemberIds: ['zeev'] },
  { id: 'dunder', name: 'Dunder Mifflin', ownerId: 'barvaz', teamMemberIds: ['lokayam', 'para'] },
  { id: 'stark', name: 'Stark Industries', ownerId: 'nemala', teamMemberIds: ['nemala', 'zeev', 'shual'] },
  { id: 'duff', name: 'Duff Brewery', ownerId: 'zeev', teamMemberIds: [] },
  { id: 'nuka', name: 'Nuka Cola', ownerId: 'zeev', teamMemberIds: ['nemala'] },
  { id: 'droptable', name: 'DROP TABLE', ownerId: 'nemala', teamMemberIds: ['kelev', 'barvaz'] },
  { id: 'lorelevanti', name: 'Lo Relevanti', ownerId: 'feature', teamMemberIds: ['feature'] },
];

export const usersById = new Map(users.map((u) => [u.id, u]));
export const accountsById = new Map(accounts.map((a) => [a.id, a]));

export const PROFILE_LABEL: Record<Profile, string> = {
  FULL: 'Full Account Access',
  ASSIGNED: 'Assigned Accounts',
  NONE: 'No Account Access',
  SPECIAL: 'Special',
};

export const PROFILE_COLOR: Record<Profile, { fill: string; stroke: string }> = {
  ASSIGNED: { fill: '#a5d8ff', stroke: '#1971c2' },
  FULL: { fill: '#b2f2bb', stroke: '#2f9e44' },
  NONE: { fill: '#e9ecef', stroke: '#868e96' },
  SPECIAL: { fill: '#ffec99', stroke: '#f08c00' },
};
