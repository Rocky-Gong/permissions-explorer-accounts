// The correctness core: who can view what.
//
// Rule: a user can view an account if ANY of:
//   - the user's profile is FULL (Full Account Access), OR
//   - the user is the account owner or a team member (Assigned to it), OR
//   - any user in their subordinate subtree (transitive) is the account owner
//     or team member (manager rollup).
//
// Only *assigned* access rolls up the hierarchy — a subordinate's own
// full-access does NOT grant the manager full visibility.

import type { Account, User } from '../data/seed';

export type ViewReason = 'full' | 'owner' | 'team' | 'manager';

export interface Viewer {
  user: User;
  reason: ViewReason;
}

/** Ids of all transitive reports of the given user (excludes the user). */
export function descendantsOf(userId: string, allUsers: User[]): Set<string> {
  const childrenByManager = new Map<string, string[]>();
  for (const u of allUsers) {
    if (u.managerId) {
      const list = childrenByManager.get(u.managerId) ?? [];
      list.push(u.id);
      childrenByManager.set(u.managerId, list);
    }
  }
  const result = new Set<string>();
  const queue = [...(childrenByManager.get(userId) ?? [])];
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (result.has(id)) continue;
    result.add(id);
    queue.push(...(childrenByManager.get(id) ?? []));
  }
  return result;
}

/** True if the user is the account owner or a team member. */
function isAssigned(account: Account, userId: string): boolean {
  return account.ownerId === userId || account.teamMemberIds.includes(userId);
}

/** All users that can view the given account, with the strongest reason. */
export function viewersOf(account: Account, allUsers: User[]): Viewer[] {
  const viewers: Viewer[] = [];
  for (const user of allUsers) {
    if (account.ownerId === user.id) {
      viewers.push({ user, reason: 'owner' });
    } else if (account.teamMemberIds.includes(user.id)) {
      viewers.push({ user, reason: 'team' });
    } else if (subtreeIsAssigned(account, user.id, allUsers)) {
      viewers.push({ user, reason: 'manager' });
    } else if (user.profile === 'FULL') {
      viewers.push({ user, reason: 'full' });
    }
  }
  return viewers;
}

/** True if any transitive report of the user is assigned to the account. */
function subtreeIsAssigned(account: Account, userId: string, allUsers: User[]): boolean {
  for (const id of descendantsOf(userId, allUsers)) {
    if (isAssigned(account, id)) return true;
  }
  return false;
}

/** All accounts the given user can view. */
export function accountsVisibleTo(user: User, allAccounts: Account[], allUsers: User[]): Account[] {
  if (user.profile === 'FULL') {
    return [...allAccounts];
  }
  const subtree = descendantsOf(user.id, allUsers);
  return allAccounts.filter(
    (a) => isAssigned(a, user.id) || [...subtree].some((id) => isAssigned(a, id)),
  );
}
