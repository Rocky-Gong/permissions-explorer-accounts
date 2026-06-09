import { useMemo } from 'react';
import ReactFlow, {
  Background,
  Controls,
  type Edge,
  type Node,
  type NodeMouseHandler,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { UserNode } from './UserNode';
import { AccountNode } from './AccountNode';
import { BeamEdge } from './BeamEdge';
import { accounts, users, type Profile } from '../data/seed';
import { accountPositions, accountsLabelPosition, userPositions } from '../domain/layout';
import { accountsVisibleTo, descendantsOf, viewersOf, type ViewReason } from '../domain/access';
import type { Selection } from '../App';

function ZoneLabel({ data }: { data: { text: string } }) {
  return (
    <div style={{ fontFamily: 'sans-serif', fontSize: 20, fontWeight: 800, color: '#868e96', letterSpacing: 1 }}>
      {data.text}
    </div>
  );
}

const nodeTypes = { user: UserNode, account: AccountNode, zoneLabel: ZoneLabel };
const edgeTypes = { beam: BeamEdge };

interface Props {
  selection: Selection;
  filter: Set<Profile>;
  showHierarchy: boolean;
  onSelect: (sel: Selection) => void;
}

export function Graph({ selection, filter, showHierarchy, onSelect }: Props) {
  const { highlightedUsers, highlightedAccounts } = useMemo(
    () => computeHighlights(selection),
    [selection],
  );

  const nodes: Node[] = useMemo(() => {
    const userNodes: Node[] = users.map((u) => ({
      id: `u:${u.id}`,
      type: 'user',
      position: userPositions.get(u.id)!,
      data: {
        name: u.name,
        role: u.role,
        profile: u.profile,
        inactive: u.inactive,
        dimmed: !filter.has(u.profile),
        highlighted: highlightedUsers.has(u.id),
      },
    }));
    const accountNodes: Node[] = accounts.map((a) => ({
      id: `a:${a.id}`,
      type: 'account',
      position: accountPositions.get(a.id)!,
      data: {
        name: a.name,
        highlighted: highlightedAccounts.has(a.id),
        selected: selection?.type === 'account' && selection.id === a.id,
      },
    }));
    const labelNode: Node = {
      id: 'label:accounts',
      type: 'zoneLabel',
      position: accountsLabelPosition,
      data: { text: 'ACCOUNTS' },
      draggable: false,
      selectable: false,
    };
    return [...userNodes, labelNode, ...accountNodes];
  }, [filter, highlightedUsers, highlightedAccounts, selection]);

  const edges: Edge[] = useMemo(
    () => buildEdges(selection, showHighlightEdges(selection), showHierarchy),
    [selection, showHierarchy],
  );

  const onNodeClick: NodeMouseHandler = (_, node) => {
    const [kind, id] = node.id.split(':');
    onSelect({ type: kind === 'u' ? 'user' : 'account', id });
  };

  return (
    <div style={{ flex: 1, height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodeClick={onNodeClick}
        onPaneClick={() => onSelect(null)}
        defaultViewport={{ x: 40, y: 30, zoom: 0.85 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}

function computeHighlights(selection: Selection) {
  const highlightedUsers = new Set<string>();
  const highlightedAccounts = new Set<string>();
  if (!selection) return { highlightedUsers, highlightedAccounts };

  if (selection.type === 'account') {
    const account = accounts.find((a) => a.id === selection.id)!;
    highlightedAccounts.add(account.id);
    for (const v of viewersOf(account, users)) highlightedUsers.add(v.user.id);
  } else {
    const user = users.find((u) => u.id === selection.id)!;
    highlightedUsers.add(user.id);
    for (const a of accountsVisibleTo(user, accounts, users)) highlightedAccounts.add(a.id);
  }
  return { highlightedUsers, highlightedAccounts };
}

function showHighlightEdges(selection: Selection): boolean {
  return selection !== null;
}

function buildEdges(selection: Selection, showAccess: boolean, showHierarchy: boolean): Edge[] {
  const edges: Edge[] = [];

  if (showHierarchy) {
    for (const u of users) {
      if (u.managerId) {
        edges.push({
          id: `h:${u.managerId}-${u.id}`,
          source: `u:${u.managerId}`,
          target: `u:${u.id}`,
          sourceHandle: 'bottom',
          targetHandle: 'top',
          type: 'smoothstep',
          style: { stroke: '#adb5bd', strokeWidth: 1.5 },
        });
      }
    }
  }

  if (showAccess && selection) {
    if (selection.type === 'account') {
      const account = accounts.find((a) => a.id === selection.id)!;
      for (const v of viewersOf(account, users)) {
        edges.push(accessEdge(account.id, v.user.id, v.reason));
      }
    } else {
      const user = users.find((u) => u.id === selection.id)!;
      const subtree = descendantsOf(user.id, users);
      for (const a of accountsVisibleTo(user, accounts, users)) {
        const viaSubtree = [...subtree].some(
          (id) => a.ownerId === id || a.teamMemberIds.includes(id),
        );
        const reason: ViewReason =
          a.ownerId === user.id
            ? 'owner'
            : a.teamMemberIds.includes(user.id)
              ? 'team'
              : viaSubtree
                ? 'manager'
                : 'full';
        edges.push(accessEdge(a.id, user.id, reason));
      }
    }
  }
  return edges;
}

const EDGE_STYLE: Record<ViewReason, { stroke: string; strokeWidth: number; strokeDasharray?: string }> = {
  // owner = strongest: thick solid dark blue
  owner: { stroke: '#1864ab', strokeWidth: 3 },
  // team member: solid teal (direct access, but not the owner)
  team: { stroke: '#0ca678', strokeWidth: 2.5 },
  // manager rollup: medium long-dash, warm magenta
  manager: { stroke: '#d6336c', strokeWidth: 2, strokeDasharray: '10 6' },
  // full access: thin fine-dotted green
  full: { stroke: '#2f9e44', strokeWidth: 1.5, strokeDasharray: '1 5' },
};

function accessEdge(accountId: string, userId: string, reason: ViewReason): Edge {
  return {
    id: `e:${accountId}-${userId}`,
    source: `u:${userId}`,
    target: `a:${accountId}`,
    sourceHandle: 'bottom',
    targetHandle: 'top',
    type: reason === 'owner' ? 'beam' : 'smoothstep',
    animated: reason === 'team',
    style: { ...EDGE_STYLE[reason] },
  };
}
