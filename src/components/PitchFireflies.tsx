"use client";
// When the pitch form comes into view, fireflies drift in from the edges of its box and settle around the Send
// button, then keep circling it gently. One canvas over the box, ignoring clicks; it stops when off screen.
import { useEffect, useRef } from "react";

export default function PitchFireflies() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!, box = canvas.parentElement!, ctx = canvas.getContext("2d"); if (!ctx) return;
    const sprite = document.createElement("canvas"); sprite.width = sprite.height = 40;
    const g = sprite.getContext("2d")!, gr = g.createRadialGradient(20, 20, 0, 20, 20, 20);
    gr.addColorStop(0, "rgba(255,250,215,1)"); gr.addColorStop(0.22, "rgba(255,214,120,0.9)"); gr.addColorStop(0.5, "rgba(150,230,110,0.3)"); gr.addColorStop(1, "rgba(150,230,110,0)"); g.fillStyle = gr; g.fillRect(0, 0, 40, 40);
    let W = 0, H = 0, dpr = 1, raf = 0, running = false, last = 0, t = 0, born = false;
    type F = { x: number; y: number; ang: number; r: number; sp: number; ph: number; size: number; delay: number };
    let flies: F[] = [];
    const target = () => { const b = box.querySelector("button[type=submit]"), c = canvas.getBoundingClientRect(); if (!b) return [W * 0.7, H * 0.8]; const r = b.getBoundingClientRect(); return [r.left - c.left + r.width / 2, r.top - c.top + r.height / 2]; };
    const resize = () => { const r = box.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; };
    const birth = () => { born = true; flies = Array.from({ length: 22 }, (_, i) => { const edge = i % 4, u = Math.random();
      return { x: edge === 0 ? u * W : edge === 1 ? W : edge === 2 ? u * W : 0, y: edge === 0 ? 0 : edge === 1 ? u * H : edge === 2 ? H : u * H, ang: Math.random() * 6.283, r: 50 + Math.random() * 110, sp: (0.4 + Math.random() * 0.5) * (Math.random() < 0.5 ? -1 : 1), ph: Math.random() * 6.283, size: 9 + Math.random() * 9, delay: i * 0.1 }; }); };
    function frame(now: number) {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; t += dt;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0); ctx!.clearRect(0, 0, W, H); ctx!.globalCompositeOperation = "lighter";
      const [tx, ty] = target();
      for (const f of flies) {
        if (t < f.delay) continue;
        f.ang += f.sp * dt;
        const gx = tx + Math.cos(f.ang) * f.r, gy = ty + Math.sin(f.ang) * f.r * 0.45;
        f.x += (gx - f.x) * Math.min(1, dt * 0.9); f.y += (gy - f.y) * Math.min(1, dt * 0.9);
        const fl = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 2 + f.ph), 3), s = f.size * (0.7 + 0.5 * fl);
        ctx!.globalAlpha = fl * Math.min(1, (t - f.delay) * 1.5); ctx!.drawImage(sprite, f.x - s, f.y - s, s * 2, s * 2);
      }
      ctx!.globalAlpha = 1; ctx!.globalCompositeOperation = "source-over";
      if (running) raf = requestAnimationFrame(frame);
    }
    const start = () => { if (running) return; if (!born) birth(); running = true; last = 0; raf = requestAnimationFrame(frame); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    resize(); const ro = new ResizeObserver(resize); ro.observe(box);
    const io = new IntersectionObserver((es) => (es[0].isIntersecting ? start() : stop()), { threshold: 0.25 }); io.observe(box);
    return () => { stop(); ro.disconnect(); io.disconnect(); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
