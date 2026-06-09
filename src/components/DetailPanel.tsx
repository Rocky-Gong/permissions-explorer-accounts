import { accountsById, usersById, PROFILE_LABEL } from '../data/seed';
import { accountsVisibleTo, descendantsOf, viewersOf, type ViewReason } from '../domain/access';
import { accounts, users } from '../data/seed';
import type { Selection } from '../App';

interface Props {
  selection: Selection;
}

export function DetailPanel({ selection }: Props) {
  if (!selection) {
    return (
      <div style={panelStyle}>
        <h3 style={h3}>Nothing selected</h3>
        <p style={{ color: '#495057', fontSize: 13 }}>
          Click an <b>account</b> to see who can view it, or a <b>user</b> to see which
          accounts they can view.
        </p>
      </div>
    );
  }

  if (selection.type === 'account') {
    const account = accountsById.get(selection.id)!;
    const viewers = viewersOf(account, users);
    const full = viewers.filter((v) => v.reason === 'full');
    const owner = viewers.filter((v) => v.reason === 'owner');
    const team = viewers.filter((v) => v.reason === 'team');
    const managers = viewers.filter((v) => v.reason === 'manager');
    return (
      <div style={panelStyle}>
        <h3 style={h3}>{account.name}</h3>
        <p style={meta}>{viewers.length} users can view this account</p>

        <Section title={`Owner — ${owner.length}`}>
          {owner.map((v) => (
            <li key={v.user.id} style={li}>
              <ReasonDot reason="owner" />
              {v.user.name}
              {v.user.inactive && ' · inactive'}
            </li>
          ))}
        </Section>

        <Section title={`Team members — ${team.length}`}>
          {team.map((v) => (
            <li key={v.user.id} style={li}>
              <ReasonDot reason="team" />
              {v.user.name}
              {v.user.inactive && ' · inactive'}
            </li>
          ))}
        </Section>

        <Section title={`Via subordinate (manager rollup) — ${managers.length}`}>
          {managers.map((v) => (
            <li key={v.user.id} style={li}>
              <ReasonDot reason="manager" />
              {v.user.name}
              {v.user.inactive && ' · inactive'}
            </li>
          ))}
        </Section>

        <Section title={`Full Account Access — ${full.length}`}>
          {full.map((v) => (
            <li key={v.user.id} style={li}>
              <ReasonDot reason="full" />
              {v.user.name}
              {v.user.inactive && ' · inactive'}
            </li>
          ))}
        </Section>
      </div>
    );
  }

  const user = usersById.get(selection.id)!;
  const visible = accountsVisibleTo(user, accounts, users);
  const subtree = descendantsOf(user.id, users);
  const viewReason = (a: (typeof accounts)[number]): ViewReason => {
    if (a.ownerId === user.id) return 'owner';
    if (a.teamMemberIds.includes(user.id)) return 'team';
    if ([...subtree].some((id) => a.ownerId === id || a.teamMemberIds.includes(id)))
      return 'manager';
    return 'full';
  };
  return (
    <div style={panelStyle}>
      <h3 style={h3}>{user.name}</h3>
      <p style={meta}>
        {user.role ? `${user.role} · ` : ''}
        {PROFILE_LABEL[user.profile]}
        {user.inactive && ' · inactive'}
      </p>
      <p style={meta}>Can view {visible.length} account{visible.length === 1 ? '' : 's'}</p>

      {(['owner', 'team', 'manager', 'full'] as ViewReason[]).map((reason) => {
        const group = visible.filter((a) => viewReason(a) === reason);
        if (group.length === 0) return null;
        return (
          <Section key={reason} title={`${REASON_SECTION[reason]} — ${group.length}`}>
            {group.map((a) => (
              <li key={a.id} style={li}>
                <ReasonDot reason={reason} />
                {a.name}
                {reason === 'team' && (
                  <span style={{ color: '#868e96' }}>
                    {' '}
                    (owner: {usersById.get(a.ownerId)?.name ?? a.ownerId})
                  </span>
                )}
                {reason === 'manager' && (
                  <span style={{ color: '#868e96' }}>
                    {' '}
                    (via {grantingSubordinates(a, subtree).join(', ')})
                  </span>
                )}
              </li>
            ))}
          </Section>
        );
      })}
      {visible.length === 0 && (
        <p style={{ ...meta, marginTop: 12 }}>This user cannot view any account.</p>
      )}
    </div>
  );
}

const REASON_COLOR: Record<ViewReason, string> = {
  owner: '#1864ab',
  team: '#0ca678',
  manager: '#d6336c',
  full: '#2f9e44',
};

// Section headers for the user view, phrased from the user's perspective.
const REASON_SECTION: Record<ViewReason, string> = {
  owner: 'Owns these accounts',
  team: 'Team member on these accounts',
  manager: 'Via subordinate (manager rollup)',
  full: 'Via full account access',
};

/** Names of the subordinates that grant a manager access to an account. */
function grantingSubordinates(
  account: (typeof accounts)[number],
  subtree: Set<string>,
): string[] {
  const names: string[] = [];
  for (const id of subtree) {
    const sub = usersById.get(id);
    if (!sub) continue;
    if (account.ownerId === id) names.push(`${sub.name} — owner`);
    else if (account.teamMemberIds.includes(id)) names.push(`${sub.name} — team member`);
  }
  return names;
}

function ReasonDot({ reason }: { reason: ViewReason }) {
  return (
    <span
      style={{
        display: 'inline-block',
        width: 9,
        height: 9,
        borderRadius: '50%',
        background: REASON_COLOR[reason],
        marginRight: 6,
      }}
    />
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{title}</div>
      <ul style={{ margin: 0, paddingLeft: 16 }}>{children}</ul>
    </div>
  );
}

const panelStyle: React.CSSProperties = {
  width: 300,
  padding: 16,
  borderLeft: '1px solid #dee2e6',
  fontFamily: 'sans-serif',
  overflowY: 'auto',
  background: '#fff',
};
const h3: React.CSSProperties = { margin: '0 0 4px', fontSize: 18 };
const meta: React.CSSProperties = { margin: 0, color: '#495057', fontSize: 13 };
const li: React.CSSProperties = { fontSize: 13, marginBottom: 2 };
