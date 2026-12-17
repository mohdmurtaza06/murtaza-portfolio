import { useMemo } from 'react';
import type { Project } from '../data';

/* Generated, monochrome-ice visuals — no stock imagery, no invented screenshots. */
function MarketVisual() {
  const candles = useMemo(() => {
    let v = 70;
    return Array.from({ length: 34 }, (_, i) => {
      const o = v;
      v = v - 1.3 + Math.sin(i * 0.9) * 4 + Math.cos(i * 0.37) * 3;
      return { x: 14 + i * 17, o, c: v, hi: Math.min(o, v) - 3 - (i % 4) * 1.5, lo: Math.max(o, v) + 3 + (i % 3) * 1.7 };
    });
  }, []);
  const line = candles.map((k, i) => `${i ? 'L' : 'M'}${k.x} ${k.c - 6}`).join(' ');
  return (
    <svg viewBox="0 0 600 140" preserveAspectRatio="xMidYMid meet">
      {[20, 50, 80, 110].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} className="v-grid" />)}
      {candles.map((k, i) => (
        <g key={i} className={k.c > k.o ? 'v-down' : 'v-up'}>
          <line x1={k.x} x2={k.x} y1={k.hi} y2={k.lo} />
          <rect x={k.x - 4} y={Math.min(k.o, k.c)} width="8" height={Math.max(Math.abs(k.c - k.o), 1.5)} />
        </g>
      ))}
      <path d={line} className="v-line" />
      <text x="16" y="134" className="v-cap">ILLUSTRATIVE · NOT REAL MARKET DATA</text>
    </svg>
  );
}

function ContainVisual() {
  const nodes: [number, number][] = [[90, 70], [190, 30], [190, 110], [300, 70], [410, 34], [410, 106], [510, 70]];
  const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]];
  return (
    <svg viewBox="0 0 600 140" preserveAspectRatio="xMidYMid meet">
      {edges.map(([a, b], i) => (
        <line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} className={a === 5 || b === 5 ? 'v-edge v-edge--cut' : 'v-edge'} />
      ))}
      <circle cx="410" cy="106" r="24" className="v-quar" />
      {nodes.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" className={i === 5 ? 'v-node v-node--hot' : 'v-node'} />
          <text y="-14" textAnchor="middle" className="v-cap">A{i}</text>
        </g>
      ))}
      <text x="16" y="134" className="v-cap">CONCEPT · AGENT GRAPH WITH ONE ISOLATED NODE</text>
    </svg>
  );
}

function FieldVisual() {
  const rings = useMemo(() => Array.from({ length: 14 }, (_, k) => {
    const pts: string[] = [];
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.08) {
      const r = 8 + k * 9 + Math.sin(a * 3 + k * 0.5) * (3 + k * 0.6) + Math.cos(a * 5 - k) * 2;
      pts.push(`${(300 + Math.cos(a) * r * 2.1).toFixed(1)},${(70 + Math.sin(a) * r * 0.62).toFixed(1)}`);
    }
    return 'M' + pts.join(' L') + 'Z';
  }), []);
  return (
    <svg viewBox="0 0 600 140" preserveAspectRatio="xMidYMid meet">
      {rings.map((d, i) => <path key={i} d={d} className={i === 4 ? 'v-contour v-contour--hot' : 'v-contour'} />)}
      <text x="16" y="134" className="v-cap">CONCEPT · TERRAIN / ENVIRONMENT LAYERS</text>
    </svg>
  );
}

export function ProjectVisual({ kind }: { kind: Project['visual'] }) {
  if (kind === 'market') return <MarketVisual />;
  if (kind === 'shield') return <ContainVisual />;
  return <FieldVisual />;
}

/** Architecture as documented in the NIFTY Intelligence README. */
export function NiftyDiagram() {
  const boxes = [
    { x: 10, t: 'SCHEDULER', s: 'Weekdays 15:45 IST' },
    { x: 160, t: 'ML PIPELINE', s: 'Daily predictor' },
    { x: 310, t: 'FASTAPI', s: 'Predictions + evaluation' },
    { x: 460, t: 'REACT + VITE', s: 'Dashboard' },
  ];
  return (
    <svg viewBox="0 0 600 170" className="arch-svg" role="img" aria-label="Architecture: scheduler triggers the ML pipeline, which writes prediction history; FastAPI serves predictions and evaluation to the React dashboard.">
      <defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 Z" className="arch-head" /></marker></defs>
      {boxes.map((b, i) => (
        <g key={b.t}>
          <rect x={b.x} y="30" width="130" height="56" className="arch-box" />
          <text x={b.x + 12} y="54" className="arch-t">{b.t}</text>
          <text x={b.x + 12} y="72" className="arch-s">{b.s}</text>
          {i < 3 && <line x1={b.x + 130} y1="58" x2={b.x + 158} y2="58" className="arch-l" markerEnd="url(#ah)" />}
        </g>
      ))}
      <rect x="160" y="118" width="280" height="36" className="arch-box arch-box--store" />
      <text x="172" y="140" className="arch-s">prediction history · verified against later outcomes</text>
      <line x1="225" y1="86" x2="225" y2="116" className="arch-l" markerEnd="url(#ah)" />
      <line x1="375" y1="116" x2="375" y2="88" className="arch-l" markerEnd="url(#ah)" />
      <text x="10" y="16" className="v-cap">ARCHITECTURE · FROM THE PROJECT README</text>
    </svg>
  );
}
