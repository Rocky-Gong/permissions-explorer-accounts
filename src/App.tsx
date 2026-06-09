import { useState } from 'react';
import { Graph } from './components/Graph';
import { DetailPanel } from './components/DetailPanel';
import { Toolbar } from './components/Toolbar';
import { Legend } from './components/Legend';
import type { Profile } from './data/seed';

export type Selection = { type: 'user' | 'account'; id: string } | null;

const ALL_PROFILES: Profile[] = ['FULL', 'ASSIGNED', 'NONE', 'SPECIAL'];

export default function App() {
  const [selection, setSelection] = useState<Selection>(null);
  const [filter, setFilter] = useState<Set<Profile>>(new Set(ALL_PROFILES));
  const [showHierarchy, setShowHierarchy] = useState(true);

  const toggleProfile = (p: Profile) => {
    setFilter((prev) => {
      const next = new Set(prev);
      next.has(p) ? next.delete(p) : next.add(p);
      return next;
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', fontFamily: 'sans-serif' }}>
      <header style={{ padding: '10px 16px', borderBottom: '1px solid #dee2e6' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0, fontSize: 18 }}>Permissions Explorer — “Permissions dev” company</h1>
        </div>
        <div style={{ marginTop: 8 }}>
          <Toolbar
            filter={filter}
            onToggleProfile={toggleProfile}
            showHierarchy={showHierarchy}
            onToggleHierarchy={() => setShowHierarchy((v) => !v)}
            onReset={() => setSelection(null)}
          />
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <Graph
          selection={selection}
          filter={filter}
          showHierarchy={showHierarchy}
          onSelect={setSelection}
        />
        <DetailPanel selection={selection} />
      </div>

      <div style={{ position: 'absolute', bottom: 16, left: 16, background: '#fff', padding: 10, borderRadius: 8, border: '1px solid #dee2e6' }}>
        <Legend />
      </div>
    </div>
  );
}
