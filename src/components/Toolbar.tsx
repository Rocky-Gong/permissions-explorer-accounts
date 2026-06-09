import { PROFILE_COLOR, PROFILE_LABEL, type Profile } from '../data/seed';

const ORDER: Profile[] = ['ASSIGNED', 'FULL', 'NONE', 'SPECIAL'];

interface Props {
  filter: Set<Profile>;
  onToggleProfile: (p: Profile) => void;
  showHierarchy: boolean;
  onToggleHierarchy: () => void;
  onReset: () => void;
}

export function Toolbar({ filter, onToggleProfile, showHierarchy, onToggleHierarchy, onReset }: Props) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontFamily: 'sans-serif', fontSize: 12 }}>
      <span style={{ fontWeight: 700 }}>Show profiles:</span>
      {ORDER.map((p) => {
        const on = filter.has(p);
        return (
          <button
            key={p}
            onClick={() => onToggleProfile(p)}
            style={{
              padding: '3px 8px',
              borderRadius: 12,
              cursor: 'pointer',
              border: `1.5px solid ${PROFILE_COLOR[p].stroke}`,
              background: on ? PROFILE_COLOR[p].fill : '#fff',
              color: '#212529',
              opacity: on ? 1 : 0.5,
            }}
          >
            {PROFILE_LABEL[p]}
          </button>
        );
      })}
      <label style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 12 }}>
        <input type="checkbox" checked={showHierarchy} onChange={onToggleHierarchy} />
        Show manager hierarchy
      </label>
      <button onClick={onReset} style={{ marginLeft: 12, padding: '3px 10px', cursor: 'pointer' }}>
        Clear selection
      </button>
    </div>
  );
}
