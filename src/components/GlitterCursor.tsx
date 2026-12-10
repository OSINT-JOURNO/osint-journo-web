"use client";
// A trail of green glitter behind the pointer, site-wide: sparks that twinkle, drift and fade. One canvas that ignores
// clicks, and it sleeps when nothing is moving. Off on touch screens and for people who ask for reduced motion.
import { useEffect, useRef } from "react";

export default function GlitterCursor() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!, ctx = canvas.getContext("2d"); if (!ctx) return;
    let W = 0, H = 0, dpr = 1, raf = 0, running = false, last = 0, px: number | null = null, py = 0;
    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; ph: number; star: boolean; gold: boolean };
    const ps: P[] = [];
    const glow = document.createElement("canvas"); glow.width = glow.height = 48;
    const g = glow.getContext("2d")!, gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    gr.addColorStop(0, "rgba(235,255,225,1)"); gr.addColorStop(0.2, "rgba(150,240,120,0.9)"); gr.addColorStop(0.5, "rgba(111,211,90,0.28)"); gr.addColorStop(1, "rgba(111,211,90,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 48, 48);
    const resize = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; };
    const spawn = (x: number, y: number, n: number) => { for (let i = 0; i < n && ps.length < 160; i++) { const a = Math.random() * 6.283, v = 10 + Math.random() * 40;
      ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, life: 0, max: 0.6 + Math.random() * 0.9, size: 2 + Math.random() * 5, ph: Math.random() * 6.283, star: Math.random() < 0.35, gold: Math.random() < 0.15 }); } };
    const star = (x: number, y: number, r: number) => { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); };
    function frame(now: number) {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0); ctx!.clearRect(0, 0, W, H); ctx!.globalCompositeOperation = "lighter";
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]; p.life += dt; if (p.life > p.max) { ps.splice(i, 1); continue; }
        p.vx *= 1 - 2.2 * dt; p.vy = p.vy * (1 - 2.2 * dt) + 22 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        const k = p.life / p.max, fade = k < 0.1 ? k / 0.1 : 1 - (k - 0.1) / 0.9, tw = 0.5 + 0.5 * Math.sin(now / 70 + p.ph);
        ctx!.globalAlpha = fade * (0.55 + 0.45 * tw);
        if (p.star) { ctx!.fillStyle = p.gold ? "rgba(255,226,140,1)" : "rgba(200,255,185,1)"; star(p.x, p.y, p.size * (0.8 + 0.6 * tw)); }
        else { const s = p.size * 2.2; ctx!.drawImage(glow, p.x - s, p.y - s, s * 2, s * 2); }
      }
      ctx!.globalAlpha = 1; ctx!.globalCompositeOperation = "source-over";
      if (ps.length) raf = requestAnimationFrame(frame); else { running = false; last = 0; ctx!.clearRect(0, 0, W, H); }
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (px === null || Math.hypot(e.clientX - px, e.clientY - py) > 7) { spawn(e.clientX, e.clientY, 2); px = e.clientX; py = e.clientY; }
      if (!running) { running = true; raf = requestAnimationFrame(frame); }
    };
    const click = (e: PointerEvent) => { if (e.pointerType === "mouse") { spawn(e.clientX, e.clientY, 14); if (!running) { running = true; raf = requestAnimationFrame(frame); } } };
    resize(); addEventListener("resize", resize); addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", click, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", resize); removeEventListener("pointermove", move); removeEventListener("pointerdown", click); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] h-screen w-screen" />;
}
