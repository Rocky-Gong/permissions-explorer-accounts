import { Handle, Position, type NodeProps } from 'reactflow';
import { PROFILE_COLOR, type Profile } from '../data/seed';

export interface UserNodeData {
  name: string;
  role?: string;
  profile: Profile;
  inactive?: boolean;
  dimmed?: boolean;
  highlighted?: boolean;
}

export function UserNode({ data }: NodeProps<UserNodeData>) {
  const { fill, stroke } = PROFILE_COLOR[data.profile];
  return (
    <div
      style={{
        width: 220,
        padding: '6px 10px',
        borderRadius: 8,
        background: fill,
        border: `${data.highlighted ? 3 : 1.5}px solid ${data.highlighted ? '#e8590c' : stroke}`,
        opacity: data.dimmed ? 0.25 : data.inactive ? 0.6 : 1,
        fontFamily: 'sans-serif',
        boxShadow: data.highlighted ? '0 0 0 3px rgba(232,89,12,0.2)' : 'none',
        cursor: 'pointer',
      }}
    >
      <Handle id="top" type="target" position={Position.Top} style={{ opacity: 0 }} />
      <Handle id="bottom" type="source" position={Position.Bottom} style={{ opacity: 0 }} />
      <Handle id="right" type="source" position={Position.Right} style={{ opacity: 0 }} />
      <Handle id="left" type="target" position={Position.Left} style={{ opacity: 0 }} />
      <div style={{ fontWeight: 600, fontSize: 13, color: '#212529' }}>
        {data.name}
        {data.inactive && <span style={{ color: '#868e96' }}> · inactive</span>}
      </div>
      {data.role && <div style={{ fontSize: 11, color: '#495057' }}>{data.role}</div>}
    </div>
  );
}
