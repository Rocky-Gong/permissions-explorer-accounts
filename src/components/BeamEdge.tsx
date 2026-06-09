import { BaseEdge, getSmoothStepPath, type EdgeProps } from 'reactflow';

// Owner edge: a solid glowing line with a bright pulse that travels along it.
export function BeamEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
}: EdgeProps) {
  const [path] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });
  const color = (style?.stroke as string) ?? '#1864ab';

  return (
    <>
      {/* soft outer glow */}
      <BaseEdge
        id={`${id}-glow`}
        path={path}
        style={{ stroke: color, strokeWidth: 8, opacity: 0.18 }}
      />
      {/* solid core line */}
      <BaseEdge id={id} path={path} style={{ stroke: color, strokeWidth: 3 }} />
      {/* travelling beam pulse */}
      <path
        d={path}
        fill="none"
        stroke="#ffffff"
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray="14 220"
        style={{ filter: `drop-shadow(0 0 4px ${color})` }}
      >
        <animate
          attributeName="stroke-dashoffset"
          from="234"
          to="0"
          dur="1.4s"
          repeatCount="indefinite"
        />
      </path>
    </>
  );
}
