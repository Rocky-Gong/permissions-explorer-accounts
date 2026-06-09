// Top-down org-chart layout: managers on top, reports in a row beneath them,
// siblings side-by-side at the same Y (so "same level" is obvious). Accounts
// are laid out in a separate strip below the whole tree.

import { accounts, users, type User } from '../data/seed';

export interface XY {
  x: number;
  y: number;
}

const NODE_W = 220;
const H_GAP = 28; // gap between sibling node boxes
const SLOT = NODE_W + H_GAP; // horizontal slot per leaf
const LEVEL_H = 130; // vertical distance between levels
const TOP = 40;
const LEFT = 40;

// --- build the forest ------------------------------------------------------
const childrenOf = new Map<string, User[]>();
for (const u of users) {
  if (u.managerId) {
    const list = childrenOf.get(u.managerId) ?? [];
    list.push(u);
    childrenOf.set(u.managerId, list);
  }
}
const roots = users.filter((u) => !u.managerId);

// --- tree packing ----------------------------------------------------------
// Assign each leaf a sequential x-slot; each parent is centered over its
// children. `cursor` tracks the next free leaf slot across the whole forest.
const userPositions = new Map<string, XY>();
let cursor = 0;
let maxDepth = 0;

function place(node: User, depth: number): number {
  maxDepth = Math.max(maxDepth, depth);
  const kids = childrenOf.get(node.id) ?? [];
  let centerSlot: number;
  if (kids.length === 0) {
    centerSlot = cursor;
    cursor += 1;
  } else {
    const childCenters = kids.map((k) => place(k, depth + 1));
    centerSlot = (childCenters[0] + childCenters[childCenters.length - 1]) / 2;
  }
  userPositions.set(node.id, {
    x: LEFT + centerSlot * SLOT,
    y: TOP + depth * LEVEL_H,
  });
  return centerSlot;
}

for (const root of roots) {
  place(root, 0);
  cursor += 1; // blank slot between separate trees
}

// --- accounts strip --------------------------------------------------------
// A grid below the tree. Width matches the tree span so it sits underneath.
const treeWidthSlots = cursor;
const ACCOUNTS_PER_ROW = Math.max(4, Math.ceil(Math.sqrt(accounts.length)));
const accountsTop = TOP + (maxDepth + 1) * LEVEL_H + 60;
const ACC_W = 200;
const ACC_H_GAP = 24;
const ACC_V_GAP = 60;

const accountPositions = new Map<string, XY>(
  accounts.map((a, i) => {
    const col = i % ACCOUNTS_PER_ROW;
    const row = Math.floor(i / ACCOUNTS_PER_ROW);
    return [
      a.id,
      { x: LEFT + col * (ACC_W + ACC_H_GAP), y: accountsTop + row * ACC_V_GAP },
    ];
  }),
);

// Position of the "Accounts" zone label (top-left of the strip).
const accountsLabelPosition: XY = { x: LEFT, y: accountsTop - 40 };

export { userPositions, accountPositions, accountsLabelPosition, treeWidthSlots };
