"use client";
// The hero's tree of skills: a glowing tree drawn on one canvas, whose three limbs are what we do (OSINT techniques,
// AI, services) and whose labelled branches are the skills under each. Branches sway, bend away from the pointer, and
// fireflies drift around the canopy. The labels are real links, positioned over the canvas. It draws only while on
// screen, and once, still, for people who ask for reduced motion.
import { useEffect, useRef } from "react";

type Group = "osint" | "ai" | "work";
type Node = { len: number; ang: number; w: number; depth: number; kids: Node[]; label?: number; group: Group; phase: number; bend: number; tip: [number, number]; base: [number, number]; abs: number };
export const SKILLS: { text: string; group: Group; href: string }[] = [
  { text: "Geolocation", group: "osint", href: "/#learn" },
  { text: "Satellite imagery", group: "osint", href: "/#visuals" },
  { text: "Ship & flight tracking", group: "osint", href: "/#build" },
  { text: "Records & sanctions", group: "osint", href: "/#investigations" },
  { text: "AI verification", group: "ai", href: "/#ai" },
  { text: "Agents & skills", group: "ai", href: "/#ai" },
  { text: "Models we train", group: "ai", href: "/#ai" },
  { text: "Story graphics", group: "work", href: "/#visuals" },
  { text: "Custom tools", group: "work", href: "/#services" },
  { text: "Training & courses", group: "work", href: "/#services" },
];
// how far beyond its branch each label sits, chosen so neighbouring labels don't overlap
const REACH = [0.78, 0.84, 1.2, 1.12, 1.3, 0.7, 1.32, 0.7, 1.02, 0.82];
const LIMBS: { group: Group; label: string; ang: number; skills: number[] }[] = [
  { group: "osint", label: "OSINT", ang: -0.98, skills: [0, 1, 2, 3] },
  { group: "ai", label: "AI", ang: 0.04, skills: [4, 5, 6] },
  { group: "work", label: "For you", ang: 0.98, skills: [7, 8, 9] },
];
const TONE: Record<Group, [number, number, number]> = { osint: [111, 211, 90], ai: [224, 184, 92], work: [120, 220, 200] };

function grow(): Node {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mk = (len: number, ang: number, w: number, depth: number, group: Group): Node => ({ len, ang, w, depth, kids: [], group, phase: rnd() * 6.283, bend: 0, tip: [0, 0], base: [0, 0], abs: 0 });
  const fill = (n: Node, depth: number) => { if (depth === 0) return; for (const s of [-1, 1]) { const k = mk(n.len * (0.68 + rnd() * 0.1), s * (0.34 + rnd() * 0.22), n.w * 0.66, n.depth + 1, n.group); n.kids.push(k); fill(k, depth - 1); } };
  const trunk = mk(0.82, 0, 13, 0, "osint");
  for (const L of LIMBS) {
    const limb = mk(L.group === "ai" ? 0.78 : 0.6, L.ang, 8.5, 1, L.group); trunk.kids.push(limb);
    const n = L.skills.length;
    L.skills.forEach((si, i) => { const b = mk(0.5 + rnd() * 0.06, (i - (n - 1) / 2) * (n > 3 ? 0.4 : 0.52), 5.5, 2, L.group); b.label = si; limb.kids.push(b); fill(b, 3); });
  }
  return trunk;
}

export default function HeroTree() {
  const wrap = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), pills = useRef<(HTMLAnchorElement | null)[]>([]);
  useEffect(() => {
    const el = wrap.current!, canvas = cv.current!, ctx = canvas.getContext("2d"); if (!ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tree = grow(); let W = 0, H = 0, dpr = 1, raf = 0, running = false, visible = true, last = 0, t = 0, unit = 1, active = -1;
    const mouse = { x: -999, y: -999, in: false };
    const glow = (rgb: [number, number, number], size: number) => { const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d")!, gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gr.addColorStop(0, "rgba(255,255,240,1)"); gr.addColorStop(0.25, `rgba(${rgb},0.85)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, size, size); return c; };
    const sprites = { osint: glow(TONE.osint, 48), ai: glow(TONE.ai, 48), work: glow(TONE.work, 48), fly: glow([255, 214, 120], 48) };
    // fireflies: drift on slow orbits around the canopy, and a few more come out where the pointer moves
    let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const flies = Array.from({ length: 26 }, () => ({ a: rnd() * 6.283, r: 0.55 + rnd() * 0.65, sp: (0.04 + rnd() * 0.08) * (rnd() < 0.5 ? -1 : 1), wob: rnd() * 6.283, size: 4 + rnd() * 6, ph: rnd() * 6.283 }));
    const sparks: { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number }[] = [];
    const resize = () => { const r = el.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); unit = W < 560 ? Math.min(H * 0.28, W * 0.21) : Math.min(H * 0.26, W * 0.19); if (!running) frame(performance.now(), true); };

    function layout(n: Node, x: number, y: number, parentAbs: number, dt: number) {
      const sway = Math.sin(t * 0.9 + n.phase) * 0.028 * n.depth + Math.sin(t * 0.37 + n.phase * 2) * 0.012 * n.depth;
      // the pointer pushes nearby branches away, more for thin ones
      let target = 0;
      if (mouse.in && n.depth >= 1) {
        const mx = (n.tip[0] + n.base[0]) / 2, my = (n.tip[1] + n.base[1]) / 2, d = Math.hypot(mouse.x - mx, mouse.y - my), R = unit * 0.9;
        if (d < R) { const cross = (n.tip[0] - n.base[0]) * (mouse.y - n.base[1]) - (n.tip[1] - n.base[1]) * (mouse.x - n.base[0]); target = -Math.sign(cross) * (1 - d / R) * (0.1 + 0.05 * n.depth); }
      }
      n.bend += (target - n.bend) * Math.min(1, dt * 5);
      n.abs = parentAbs + n.ang + sway + n.bend;
      const L = n.len * unit; n.base = [x, y]; n.tip = [x + Math.sin(n.abs) * L, y - Math.cos(n.abs) * L];
      for (const k of n.kids) layout(k, n.tip[0], n.tip[1], n.abs, dt);
    }
    const mix = (a: [number, number, number], b: [number, number, number], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",");
    function drawBranch(n: Node, lit: boolean) {
      const cpx = (n.base[0] + n.tip[0]) / 2 + Math.cos(n.abs) * n.len * unit * 0.08, cpy = (n.base[1] + n.tip[1]) / 2 + Math.sin(n.abs) * n.len * unit * 0.08;
      const k = Math.min(1, n.depth / 5), col = mix([200, 160, 80], TONE[n.group], 0.35 + k * 0.65), w = Math.max(0.7, n.w * unit / 150);
      ctx!.globalCompositeOperation = "lighter"; ctx!.strokeStyle = `rgba(${col},${lit ? 0.28 : 0.12})`; ctx!.lineWidth = w * 3.4; ctx!.beginPath(); ctx!.moveTo(n.base[0], n.base[1]); ctx!.quadraticCurveTo(cpx, cpy, n.tip[0], n.tip[1]); ctx!.stroke();
      ctx!.globalCompositeOperation = "source-over"; ctx!.strokeStyle = `rgba(${col},${lit ? 1 : 0.82})`; ctx!.lineWidth = w; ctx!.beginPath(); ctx!.moveTo(n.base[0], n.base[1]); ctx!.quadraticCurveTo(cpx, cpy, n.tip[0], n.tip[1]); ctx!.stroke();
      const branchLit = lit || (n.label !== undefined && n.label === active);
      if (!n.kids.length) { ctx!.globalCompositeOperation = "lighter"; const s = (branchLit ? 9 : 6) + Math.sin(t * 2 + n.phase) * 1.5; ctx!.globalAlpha = 0.75 + 0.25 * Math.sin(t * 1.6 + n.phase); ctx!.drawImage(sprites[n.group], n.tip[0] - s, n.tip[1] - s, s * 2, s * 2); ctx!.globalAlpha = 1; ctx!.globalCompositeOperation = "source-over"; }
      for (const c of n.kids) drawBranch(c, branchLit);
    }
    function frame(now: number, once = false) {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (!still) t += dt;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0); ctx!.clearRect(0, 0, W, H);
      const bx = W * 0.5, by = H * 0.9;
      layout(tree, bx, by, 0, dt);
      // roots, then the tree
      ctx!.strokeStyle = "rgba(224,184,92,0.45)"; ctx!.lineCap = "round";
      for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.42; ctx!.lineWidth = 2.2 - Math.abs(i - 3) * 0.35; ctx!.beginPath(); ctx!.moveTo(bx, by); ctx!.quadraticCurveTo(bx + Math.sin(a) * unit * 0.35, by + 4, bx + Math.sin(a) * unit * 0.9, by + 10 + Math.abs(i - 3) * 2); ctx!.stroke(); }
      drawBranch(tree, false);
      // labels ride the branches: each sits beyond its branch, along the branch's direction
      tree.kids.forEach((limb) => limb.kids.forEach((b) => {
        const p = pills.current[b.label!]; if (!p || !p.offsetParent) return;   // on small screens the labels are a list instead
        const reach = unit * REACH[b.label!], x = b.tip[0] + Math.sin(b.abs) * reach, y = b.tip[1] - Math.cos(b.abs) * reach;
        p.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`; p.style.opacity = "1";
      }));
      // fireflies around the canopy
      ctx!.globalCompositeOperation = "lighter";
      const cx = bx, cy = by - unit * 2.0;
      for (const f of flies) {
        if (!still) { f.a += f.sp * dt; f.wob += dt * 0.8; }
        const x = cx + Math.cos(f.a) * unit * 2.3 * f.r + Math.sin(f.wob) * 12, y = cy + Math.sin(f.a) * unit * 1.3 * f.r + Math.cos(f.wob * 0.7) * 10;
        const fl = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.5 + f.ph), 3), s = f.size * (0.7 + 0.5 * fl);
        ctx!.globalAlpha = fl * 0.9; ctx!.drawImage(sprites.fly, x - s, y - s, s * 2, s * 2);
      }
      for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.life += dt; if (s.life > s.max) { sparks.splice(i, 1); continue; }
        s.vy -= 8 * dt; s.x += s.vx * dt; s.y += s.vy * dt; const k = s.life / s.max; ctx!.globalAlpha = (k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8) * 0.9; ctx!.drawImage(sprites.fly, s.x - s.size, s.y - s.size, s.size * 2, s.size * 2); }
      ctx!.globalAlpha = 1; ctx!.globalCompositeOperation = "source-over";
      if (!once && running) raf = requestAnimationFrame((n) => frame(n));
    }
    const start = () => { if (still || running || !visible || document.hidden) return; running = true; last = 0; raf = requestAnimationFrame((n) => frame(n)); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    let lx = 0, ly = 0;
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.in = true;
      if (!still && Math.hypot(mouse.x - lx, mouse.y - ly) > 26 && sparks.length < 40) { lx = mouse.x; ly = mouse.y; sparks.push({ x: mouse.x, y: mouse.y, vx: (Math.random() - 0.5) * 30, vy: -10 - Math.random() * 20, life: 0, max: 1.2 + Math.random(), size: 5 + Math.random() * 5 }); } };
    const leave = () => { mouse.in = false; };
    el.addEventListener("pointermove", move, { passive: true }); el.addEventListener("pointerleave", leave);
    const enter = (i: number) => () => { active = i; if (still) frame(performance.now(), true); }, out = () => { active = -1; if (still) frame(performance.now(), true); };
    const handlers = pills.current.map((p, i) => { if (!p) return null; const a = enter(i); p.addEventListener("pointerenter", a); p.addEventListener("focus", a); p.addEventListener("pointerleave", out); p.addEventListener("blur", out); return a; });
    const ro = new ResizeObserver(resize); ro.observe(el);
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) start(); else stop(); }); io.observe(el);
    const vis = () => (document.hidden ? stop() : start()); document.addEventListener("visibilitychange", vis);
    resize(); start();
    return () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave);
      pills.current.forEach((p, i) => { const a = handlers[i]; if (p && a) { p.removeEventListener("pointerenter", a); p.removeEventListener("focus", a); p.removeEventListener("pointerleave", out); p.removeEventListener("blur", out); } }); };
  }, []);
  const dot: Record<Group, string> = { osint: "bg-accent", ai: "bg-[#e0b85c]", work: "bg-[#78dcc8]" };
  return (
    <div ref={wrap} className="relative mb-40 aspect-[1.02] w-full select-none sm:mb-0">
      <canvas ref={cv} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <nav aria-label="What we do">
        {SKILLS.map((s, i) => (
          <a key={s.text} href={s.href} ref={(n) => { pills.current[i] = n; }} style={{ opacity: 0 }}
            className="absolute left-0 top-0 hidden items-center sm:inline-flex gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-[#07100b]/80 px-2.5 py-1 text-[11px] font-medium text-zinc-200 shadow-lg shadow-black/40 backdrop-blur transition-[background,border-color,color] duration-200 hover:border-accent/70 hover:bg-[#0d1d14] hover:text-white focus-visible:border-accent sm:text-[12px]">
            <span className={`h-1.5 w-1.5 rounded-full ${dot[s.group]}`} aria-hidden="true" />{s.text}
          </a>
        ))}
      </nav>
      <ul className="absolute inset-x-0 top-full mt-2 flex flex-wrap justify-center gap-2 sm:hidden">
        {SKILLS.map((s) => (
          <li key={s.text}><a href={s.href} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[12px] text-zinc-300"><span className={`h-1.5 w-1.5 rounded-full ${dot[s.group]}`} aria-hidden="true" />{s.text}</a></li>
        ))}
      </ul>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
        <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-accent" />OSINT</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#e0b85c]" />AI</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#78dcc8]" />For you</span>
      </div>
    </div>
  );
}
