"use client";
// The hero's living map: a tilted sea with low-poly ships and aircraft, drawn in 3D on one canvas with no library.
// The view leans towards the pointer; hovering a vessel or aircraft lifts it and names it. It draws only while on
// screen, and once (still) for people who ask for reduced motion.
import { useEffect, useRef } from "react";

type V3 = [number, number, number];
type Tri = { p: [V3, V3, V3]; c: [number, number, number] };

// ---------------------------------------------------------------- meshes (model space: x forward, y up, z to port)
function box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: [number, number, number]): Tri[] {
  const v = (x: number, y: number, z: number): V3 => [x, y, z];
  const q = (a: V3, b: V3, cc: V3, d: V3): Tri[] => [{ p: [a, b, cc], c }, { p: [a, cc, d], c }];
  const [a, b, cc, d] = [v(x0, y1, z0), v(x1, y1, z0), v(x1, y1, z1), v(x0, y1, z1)], [e, f, g, h] = [v(x0, y0, z0), v(x1, y0, z0), v(x1, y0, z1), v(x0, y0, z1)];
  return [...q(a, b, cc, d), ...q(e, h, g, f), ...q(a, e, f, b), ...q(d, cc, g, h), ...q(b, f, g, cc), ...q(a, d, h, e)];
}
function shipMesh(len: number, beam: number, tone: [number, number, number]): Tri[] {
  const L = len / 2, B = beam / 2, H = 0.32, bow = L + len * 0.18;
  const hull: Tri[] = [];
  const top: V3[] = [[-L, H, -B], [L, H, -B], [bow, H, 0], [L, H, B], [-L, H, B]], bot: V3[] = [[-L * 0.95, 0, -B * 0.8], [L * 0.95, 0, -B * 0.8], [bow * 0.92, 0, 0], [L * 0.95, 0, B * 0.8], [-L * 0.95, 0, B * 0.8]];
  const deck: [number, number, number] = [tone[0] * 0.55 + 40, tone[1] * 0.55 + 40, tone[2] * 0.55 + 40];
  hull.push({ p: [top[0], top[1], top[3]], c: deck }, { p: [top[0], top[3], top[4]], c: deck }, { p: [top[1], top[2], top[3]], c: deck });
  for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; hull.push({ p: [top[i], bot[i], bot[j]], c: tone }, { p: [top[i], bot[j], top[j]], c: tone }); }
  return [...hull, ...box(-L * 0.85, -L * 0.25, H, H + 0.55, -B * 0.7, B * 0.7, [228, 236, 230]), ...box(-L * 0.7, -L * 0.5, H + 0.55, H + 0.95, -0.08, 0.08, [200, 210, 205])];
}
function planeMesh(): Tri[] {
  const body: [number, number, number] = [236, 242, 238], wing: [number, number, number] = [210, 222, 214];
  const t = (a: V3, b: V3, c: V3, col = wing): Tri => ({ p: [a, b, c], c: col });
  return [...box(-0.9, 0.9, -0.1, 0.1, -0.11, 0.11, body), ...box(0.9, 1.15, -0.07, 0.07, -0.07, 0.07, body),
    t([0.25, 0, 0], [-0.25, 0, -1.25], [-0.45, 0, -1.25]), t([0.25, 0, 0], [-0.45, 0, -1.25], [-0.25, 0, 0]),
    t([0.25, 0, 0], [-0.45, 0, 1.25], [-0.25, 0, 1.25]), t([0.25, 0, 0], [-0.25, 0, 0], [-0.45, 0, 1.25]),
    t([-0.7, 0, 0], [-0.95, 0, -0.45], [-1.0, 0, -0.45]), t([-0.7, 0, 0], [-1.0, 0, 0.45], [-0.95, 0, 0.45]), t([-0.7, 0, 0], [-0.98, 0, 0], [-1.0, 0.42, 0], body)];
}

const SHIPS = [
  { label: "Cargo ship · tracked by AIS", mesh: shipMesh(2.1, 0.62, [58, 120, 92]), lane: [-9, -2.4, 9, 1.2], speed: 0.33, phase: 0.1, dark: false },
  { label: "Tanker · signal gap", mesh: shipMesh(2.5, 0.72, [150, 92, 60]), lane: [8, 4.2, -8, 2.6], speed: 0.24, phase: 0.55, dark: true },
  { label: "Survey vessel", mesh: shipMesh(1.5, 0.48, [70, 110, 150]), lane: [-6, 6.5, 7, -6.5], speed: 0.28, phase: 0.3, dark: false },
  { label: "Patrol boat", mesh: shipMesh(1.0, 0.36, [120, 128, 124]), lane: [5, -7, -7, -3], speed: 0.45, phase: 0.8, dark: false },
];
const PLANES = [
  { label: "Aircraft · ADS-B", cx: 1.5, cz: 0.5, r: 5.2, alt: 3.2, speed: 0.11, phase: 0 },
  { label: "Maritime patrol aircraft", cx: -2.5, cz: -1, r: 3.6, alt: 2.4, speed: -0.15, phase: 2.2 },
];
// a dotted island in one corner, so the sea reads as a map
const ISLAND: [number, number][] = [[-10, -10], [-4.5, -10], [-3.6, -8.2], [-5.2, -6.6], [-4.4, -5.0], [-6.8, -3.6], [-10, -4.2]];
const inPoly = (x: number, z: number) => { let ins = false; for (let i = 0, j = ISLAND.length - 1; i < ISLAND.length; j = i++) { const [xi, zi] = ISLAND[i], [xj, zj] = ISLAND[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) ins = !ins; } return ins; };
const LAND: [number, number][] = []; for (let x = -10; x <= -3; x += 0.42) for (let z = -10; z <= -3; z += 0.42) if (inPoly(x, z)) LAND.push([x, z]);

export default function HeroScene() {
  const wrap = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = wrap.current!, canvas = cv.current!, ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1, raf = 0, running = false, visible = true, last = 0, t = 8;
    const view = { yaw: 0.62, pitch: 0.72, ty: 0.62, tp: 0.72 }, mouse = { x: -1, y: -1, in: false };
    const lift = new Map<string, number>(); let hovered = "";
    const resize = () => { const r = el.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); if (!running) draw(); };
    // camera
    const project = (p: V3): [number, number, number] => {
      const cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
      const x1 = p[0] * cy - p[2] * sy, z1 = p[0] * sy + p[2] * cy, y2 = p[1] * cp - z1 * sp, z2 = p[1] * sp + z1 * cp + 24;
      const f = Math.min(W, H) * 1.12 / z2; return [W / 2 + x1 * f, H * 0.56 - y2 * f, z2];
    };
    const place = (m: Tri[], x: number, y: number, z: number, heading: number, roll = 0, s = 1): Tri[] => {
      const ch = Math.cos(heading), sh = Math.sin(heading), cr = Math.cos(roll), sr = Math.sin(roll);
      const tf = (v: V3): V3 => { const xr = v[0] * s, yr = (v[1] * cr - v[2] * sr) * s, zr = (v[1] * sr + v[2] * cr) * s; return [x + xr * ch + zr * sh, y + yr, z - xr * sh + zr * ch]; };
      return m.map((tr) => ({ p: [tf(tr.p[0]), tf(tr.p[1]), tf(tr.p[2])], c: tr.c }));
    };
    const laneAt = (s: (typeof SHIPS)[number], u: number): [number, number, number] => { const [x0, z0, x1, z1] = s.lane; const k = ((u % 1) + 1) % 1; return [x0 + (x1 - x0) * k, z0 + (z1 - z0) * k, Math.atan2(-(z1 - z0), x1 - x0)]; };

    function draw() {
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0); ctx!.clearRect(0, 0, W, H);
      // sea grid
      ctx!.lineWidth = 1;
      for (let i = -10; i <= 10; i += 2) {
        for (const [a, b] of [[[i, 0, -10], [i, 0, 10]], [[-10, 0, i], [10, 0, i]]] as [V3, V3][]) {
          const pa = project(a), pb = project(b); ctx!.strokeStyle = "rgba(111,211,90,0.09)"; ctx!.beginPath(); ctx!.moveTo(pa[0], pa[1]); ctx!.lineTo(pb[0], pb[1]); ctx!.stroke();
        }
      }
      // edge of the map
      ctx!.strokeStyle = "rgba(111,211,90,0.28)"; ctx!.beginPath();
      ([[-10, 0, -10], [10, 0, -10], [10, 0, 10], [-10, 0, 10]] as V3[]).forEach((p, i) => { const q = project(p); if (i) ctx!.lineTo(q[0], q[1]); else ctx!.moveTo(q[0], q[1]); }); ctx!.closePath(); ctx!.stroke();
      // land, in dots
      ctx!.fillStyle = "rgba(224,184,92,0.55)";
      for (const [x, z] of LAND) { const q = project([x, 0, z]); const r = Math.max(0.6, 260 / q[2] / 9); ctx!.beginPath(); ctx!.arc(q[0], q[1], r, 0, 6.283); ctx!.fill(); }
      // radar sweep from the island's tip
      const o = project([-4.2, 0, -5.4]), ang = t * 0.6;
      const g = ctx!.createRadialGradient(o[0], o[1], 0, o[0], o[1], Math.min(W, H) * 0.5); g.addColorStop(0, "rgba(111,211,90,0.20)"); g.addColorStop(1, "rgba(111,211,90,0)");
      ctx!.fillStyle = g; ctx!.beginPath(); ctx!.moveTo(o[0], o[1]);
      for (let k = 0; k <= 12; k++) { const a = ang + k * 0.045; const q = project([-4.2 + Math.cos(a) * 9, 0, -5.4 + Math.sin(a) * 9]); ctx!.lineTo(q[0], q[1]); }
      ctx!.closePath(); ctx!.fill();

      const tris: (Tri & { d: number })[] = [], labels: { id: string; label: string; at: [number, number, number] }[] = [];
      const add = (list: Tri[]) => { for (const tr of list) { const d = (project(tr.p[0])[2] + project(tr.p[1])[2] + project(tr.p[2])[2]) / 3; tris.push({ ...tr, d }); } };
      // ships, with their wakes and tracks
      SHIPS.forEach((s, i) => {
        const u = s.phase + t * s.speed * 0.02, [x, z, hd] = laneAt(s, u), id = "s" + i, l = lift.get(id) || 0;
        for (let k = 1; k <= 28; k++) { // track behind: dotted, and broken where the tanker "went dark"
          const [tx, tz] = laneAt(s, u - k * 0.012); if (s.dark && k > 8 && k < 19) continue;
          const q = project([tx, 0, tz]); ctx!.fillStyle = s.dark && k >= 19 ? "rgba(240,82,90,0.55)" : `rgba(150,235,200,${0.5 - k * 0.016})`; ctx!.fillRect(q[0] - 1, q[1] - 1, 2, 2);
        }
        add(place(s.mesh, x, 0.02 + l * 0.9, z, hd, Math.sin(t * 1.3 + i) * 0.05, 1.05 + l * 0.35));
        labels.push({ id, label: s.label, at: project([x, 1.5 + l * 1.2, z]) });
      });
      // aircraft, banking on their circles, with shadows on the sea
      PLANES.forEach((p, i) => {
        const a = p.phase + t * p.speed, x = p.cx + Math.cos(a) * p.r, z = p.cz + Math.sin(a) * p.r, hd = -a - Math.sign(p.speed) * Math.PI / 2, id = "p" + i, l = lift.get(id) || 0;
        const sh = project([x, 0, z]); ctx!.fillStyle = "rgba(0,0,0,0.35)"; ctx!.beginPath(); ctx!.ellipse(sh[0], sh[1], 900 / sh[2], 380 / sh[2], 0, 0, 6.283); ctx!.fill();
        add(place(planeMesh(), x, p.alt + l * 0.8, z, hd, -Math.sign(p.speed) * 0.38, 1.15 + l * 0.4));
        labels.push({ id, label: p.label, at: project([x, p.alt + 0.9 + l, z]) });
      });
      // painter's order, flat shading from a light up and to the left
      tris.sort((a, b) => b.d - a.d);
      for (const tr of tris) {
        const [a, b, c] = tr.p, u: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v: V3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        const n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], nl = Math.hypot(...n) || 1;
        const k = 0.55 + 0.45 * Math.abs((n[0] * -0.4 + n[1] * 0.85 + n[2] * 0.35) / nl);
        const pa = project(a), pb = project(b), pc = project(c);
        ctx!.fillStyle = `rgb(${tr.c[0] * k | 0},${tr.c[1] * k | 0},${tr.c[2] * k | 0})`; ctx!.strokeStyle = ctx!.fillStyle;
        ctx!.beginPath(); ctx!.moveTo(pa[0], pa[1]); ctx!.lineTo(pb[0], pb[1]); ctx!.lineTo(pc[0], pc[1]); ctx!.closePath(); ctx!.fill(); ctx!.stroke();
      }
      // hover: the nearest object under the pointer lifts and is named
      let best = "", bd = 54;
      if (mouse.in) for (const lb of labels) { const d = Math.hypot(lb.at[0] - mouse.x, lb.at[1] + 18 - mouse.y); if (d < bd) { bd = d; best = lb.id; } }
      hovered = best; el.style.cursor = best ? "pointer" : "default";
      for (const lb of labels) {
        const l = lift.get(lb.id) || 0; if (l < 0.05 || lb.id !== hovered) continue;   // only the one under the pointer is named
        ctx!.globalAlpha = Math.min(1, l * 1.4); ctx!.font = "600 12px Inter, system-ui, sans-serif";
        const w = ctx!.measureText(lb.label).width + 16, x = lb.at[0] - w / 2, y = lb.at[1] - 30;
        ctx!.fillStyle = "rgba(6,10,8,0.85)"; ctx!.strokeStyle = "rgba(111,211,90,0.7)"; ctx!.beginPath(); ctx!.roundRect(x, y, w, 22, 6); ctx!.fill(); ctx!.stroke();
        ctx!.fillStyle = "#e9f5ec"; ctx!.fillText(lb.label, x + 8, y + 15); ctx!.globalAlpha = 1;
      }
    }
    function frame(now: number) {
      if (!running) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; t += dt;
      view.yaw += (view.ty - view.yaw) * Math.min(1, dt * 3); view.pitch += (view.tp - view.pitch) * Math.min(1, dt * 3);
      for (const id of ["s0", "s1", "s2", "s3", "p0", "p1"]) { const cur = lift.get(id) || 0, goal = id === hovered ? 1 : 0; lift.set(id, cur + (goal - cur) * Math.min(1, dt * 6)); }
      draw(); raf = requestAnimationFrame(frame);
    }
    const start = () => { if (still || running || !visible || document.hidden) return; running = true; last = 0; raf = requestAnimationFrame(frame); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.in = true;
      view.ty = 0.62 + (mouse.x / W - 0.5) * 0.5; view.tp = 0.72 + (mouse.y / H - 0.5) * 0.22; if (still) draw(); };
    const leave = () => { mouse.in = false; view.ty = 0.62; view.tp = 0.72; };
    el.addEventListener("pointermove", move, { passive: true }); el.addEventListener("pointerleave", leave);
    const ro = new ResizeObserver(resize); ro.observe(el);
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) start(); else stop(); }); io.observe(el);
    const vis = () => (document.hidden ? stop() : start()); document.addEventListener("visibilitychange", vis);
    resize(); start();
    return () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <div ref={wrap} className="relative aspect-[1.08] w-full select-none" role="img" aria-label="An animated map: ships cross a sea, one leaving a broken track where its signal went dark, while aircraft circle overhead.">
      <canvas ref={cv} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
