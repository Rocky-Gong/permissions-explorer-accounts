import { describe, it, expect } from 'vitest';
import { accountsVisibleTo, descendantsOf, viewersOf } from './access';
import { accounts, accountsById, users, usersById } from '../data/seed';

const user = (id: string) => usersById.get(id)!;
const account = (id: string) => accountsById.get(id)!;
const visibleIds = (id: string) =>
  accountsVisibleTo(user(id), accounts, users).map((a) => a.id).sort();

describe('descendantsOf', () => {
  it('returns the full transitive subtree', () => {
    // shual -> {maor, kelev}; barvaz -> shual -> ...; shafan -> {barvaz, nemala}
    expect([...descendantsOf('shual', users)].sort()).toEqual(['kelev', 'maor'].sort());
    expect([...descendantsOf('shafan', users)].sort()).toEqual(
      ['barvaz', 'shual', 'maor', 'kelev', 'nemala'].sort(),
    );
  });

  it('a leaf user has no descendants', () => {
    expect([...descendantsOf('maor', users)]).toEqual([]);
  });
});

describe('accountsVisibleTo', () => {
  it('FULL profile sees every account', () => {
    expect(accountsVisibleTo(user('gisha'), accounts, users)).toHaveLength(accounts.length);
  });

  it('a leaf ASSIGNED user sees only owned or team-member accounts', () => {
    // Kelev is a leaf: team-member on pollos, eizebasa, droptable, lumon.
    expect(visibleIds('kelev')).toEqual(['droptable', 'eizebasa', 'lumon', 'pollos'].sort());
  });

  it('a manager also sees accounts assigned to subordinates (transitive)', () => {
    // Zeev's own: pepsi, duff, nuka, kombina, stark.
    // Reports hatul -> para add: cocacola, wayne (hatul); fanta, shitat, dunder (para).
    expect(visibleIds('zeev')).toEqual(
      ['pepsi', 'duff', 'nuka', 'kombina', 'stark', 'cocacola', 'wayne', 'fanta', 'shitat', 'dunder'].sort(),
    );
  });

  it('a subordinate full-access does NOT grant the manager full visibility', () => {
    // Menahel manages gisha (FULL) but is himself ASSIGNED. He must NOT see all 16
    // accounts — only the union of assigned accounts across his subtree.
    expect(visibleIds('menahel').length).toBeLessThan(accounts.length);
  });

  it('NONE profile sees nothing (unless explicitly assigned)', () => {
    expect(accountsVisibleTo(user('engisha'), accounts, users)).toEqual([]);
    expect(visibleIds('feature')).toEqual(['lorelevanti']);
  });
});

describe('viewersOf', () => {
  const pepsiReason = (id: string) =>
    viewersOf(account('pepsi'), users).find((v) => v.user.id === id)?.reason;

  it('includes assigned users, their managers (rollup), and all FULL users', () => {
    const ids = viewersOf(account('pepsi'), users).map((v) => v.user.id).sort();
    // owner zeev + team hatul (assigned); menahel (manager of zeev/hatul);
    // full users gisha, lokayam.
    expect(ids).toEqual(['gisha', 'hatul', 'lokayam', 'menahel', 'zeev'].sort());
  });

  it('distinguishes owner vs team member, and applies owner > team > manager > full', () => {
    expect(pepsiReason('zeev')).toBe('owner'); // owner of pepsi
    expect(pepsiReason('hatul')).toBe('team'); // team member of pepsi
    expect(pepsiReason('menahel')).toBe('manager');
    expect(pepsiReason('gisha')).toBe('full');
  });

  it('cross-branch: Zeev views Stark Industries as team-member', () => {
    const viewers = viewersOf(account('stark'), users);
    expect(viewers.find((v) => v.user.id === 'zeev')?.reason).toBe('team');
  });

  it('a user who is both FULL and a team member is reported as team', () => {
    // Lo Kayam (FULL) is a team member on Dunder Mifflin -> team wins over full.
    const viewers = viewersOf(account('dunder'), users);
    expect(viewers.find((v) => v.user.id === 'lokayam')?.reason).toBe('team');
  });
});
