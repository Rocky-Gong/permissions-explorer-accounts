import { PROFILE_COLOR, PROFILE_LABEL, type Profile } from '../data/seed';

const ORDER: Profile[] = ['ASSIGNED', 'FULL', 'NONE', 'SPECIAL'];

export function Legend() {
  return (
    <div style={{ fontFamily: 'sans-serif', fontSize: 12 }}>
      <div style={{ fontWeight: 700, marginBottom: 6 }}>Legend</div>
      {ORDER.map((p) => (
        <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span
            style={{
              width: 18,
              height: 14,
              borderRadius: 3,
              background: PROFILE_COLOR[p].fill,
              border: `1.5px solid ${PROFILE_COLOR[p].stroke}`,
            }}
          />
          {PROFILE_LABEL[p]}
        </div>
      ))}
      <div style={{ marginTop: 8, display: 'grid', gap: 6 }}>
        <EdgeKey color="#1864ab" width={3} label="owner of account" />
        <EdgeKey color="#0ca678" width={2.5} label="team member of account" />
        <EdgeKey color="#d6336c" width={2} dash="10 6" label="via subordinate (manager rollup)" />
        <EdgeKey color="#2f9e44" width={1.5} dash="1 5" label="via full access" />
        <EdgeKey color="#adb5bd" width={1.5} label="manages (hierarchy)" />
      </div>
    </div>
  );
}

function EdgeKey({
  color,
  width,
  dash,
  label,
}: {
  color: string;
  width: number;
  dash?: string;
  label: string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <svg width={32} height={10} style={{ flex: 'none' }}>
        <line
          x1={0}
          y1={5}
          x2={32}
          y2={5}
          stroke={color}
          strokeWidth={width}
          strokeDasharray={dash}
          strokeLinecap="round"
        />
      </svg>
      <span style={{ color: '#495057' }}>{label}</span>
    </div>
  );
}
