import { Handle, Position, type NodeProps } from 'reactflow';

export interface AccountNodeData {
  name: string;
  dimmed?: boolean;
  highlighted?: boolean;
  selected?: boolean;
}

export function AccountNode({ data }: NodeProps<AccountNodeData>) {
  const border = data.selected ? '#6741d5' : data.highlighted ? '#e8590c' : '#495057';
  return (
    <div
      style={{
        width: 200,
        padding: '8px 10px',
        borderRadius: 8,
        background: '#ffffff',
        border: `${data.selected || data.highlighted ? 3 : 1.5}px solid ${border}`,
        opacity: data.dimmed ? 0.25 : 1,
        fontFamily: 'sans-serif',
        fontWeight: 600,
        fontSize: 13,
        color: '#212529',
        cursor: 'pointer',
      }}
    >
      <Handle id="top" type="target" position={Position.Top} style={{ opacity: 0 }} />
      <Handle id="left" type="target" position={Position.Left} style={{ opacity: 0 }} />
      {data.name}
    </div>
  );
}
