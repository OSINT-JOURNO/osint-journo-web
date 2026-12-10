// A tree whose branches are a network: roots below, a canopy of linked, glowing nodes above. Drawn once on the server
// from a fixed seed, so it costs no script. The branches draw themselves in and the nodes glimmer, all in CSS.
type Seg = { d: string; w: number; delay: number };
function grow() {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const segs: Seg[] = [], nodes: [number, number, number][] = [];
  const branch = (x: number, y: number, ang: number, len: number, w: number, depth: number, delay: number) => {
    const bend = (ang + Math.PI / 2) * 0.35 + (rnd() - 0.5) * 0.15;   // branches curve outwards, away from the trunk
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len, cx = x + Math.cos(ang - bend) * len * 0.55, cy = y + Math.sin(ang - bend) * len * 0.55;
    segs.push({ d: `M${x.toFixed(1)} ${y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`, w, delay });
    if (depth === 0) { nodes.push([x2, y2, delay + 0.9]); return; }
    const n = depth > 3 ? 2 : 2 + (rnd() < 0.35 ? 1 : 0);
    const spread = depth > 4 ? 0.72 : 0.52;
    for (let i = 0; i < n; i++) branch(x2, y2, ang + (i - (n - 1) / 2) * (spread + rnd() * 0.18) + (rnd() - 0.5) * 0.12, len * (0.7 + rnd() * 0.1), w * 0.68, depth - 1, delay + 0.3);
  };
  branch(500, 600, -Math.PI / 2, 125, 10, 7, 0);
  for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + (i - 3) * 0.32; segs.push({ d: `M500 600Q${(500 + Math.cos(a) * 60).toFixed(1)} ${(600 + Math.sin(a) * 25).toFixed(1)} ${(500 + Math.cos(a) * 170).toFixed(1)} ${(600 + Math.sin(a) * 38).toFixed(1)}`, w: 3, delay: 0.2 }); }
  return { segs, nodes };
}
const TREE = grow();

export default function TreeOfLinks({ className = "" }: { className?: string }) {
  const links: [number, number, number, number][] = [];
  const ns = TREE.nodes; for (let i = 0; i < ns.length; i++) for (let j = i + 1; j < ns.length; j++) { const d = Math.hypot(ns[i][0] - ns[j][0], ns[i][1] - ns[j][1]); if (d < 80 && d > 24 && (i + j) % 4 === 0) links.push([ns[i][0], ns[i][1], ns[j][0], ns[j][1]]); }
  return (
    <svg viewBox="0 0 1000 660" className={`oj-tree ${className}`} aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      <defs>
        <linearGradient id="trunk" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#e0b85c" stopOpacity=".55" /><stop offset="1" stopColor="#6fd35a" stopOpacity=".55" /></linearGradient>
        <radialGradient id="leaf"><stop offset="0" stopColor="#eaffdf" /><stop offset=".4" stopColor="#6fd35a" stopOpacity=".7" /><stop offset="1" stopColor="#6fd35a" stopOpacity="0" /></radialGradient>
      </defs>
      <g fill="none" stroke="#6fd35a" strokeOpacity=".16" strokeWidth="1" strokeDasharray="2 5">{links.map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} />)}</g>
      <g fill="none" stroke="url(#trunk)" strokeLinecap="round">{TREE.segs.map((s, i) => <path key={i} d={s.d} strokeWidth={s.w} pathLength={1} className="oj-branch" style={{ animationDelay: `${s.delay}s` }} />)}</g>
      <g>{TREE.nodes.map(([x, y, d], i) => <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 9 : 6} fill="url(#leaf)" className="oj-node" style={{ animationDelay: `${d}s, ${(i % 7) * 0.6 + d}s` }} />)}</g>
    </svg>
  );
}
