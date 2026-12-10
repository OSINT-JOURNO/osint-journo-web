"use client";
// A vine down the left edge of the page that grows as you scroll, with a bud at each section that lights up as you
// reach it. One SVG, redrawn only on scroll and resize. Hidden on narrow screens; for reduced motion it is simply drawn.
import { useEffect, useRef, useState } from "react";

export default function ScrollVine() {
  const box = useRef<HTMLDivElement>(null), path = useRef<SVGPathElement>(null);
  const [shape, setShape] = useState<{ h: number; d: string; buds: { y: number; x: number }[] }>({ h: 0, d: "", buds: [] });
  const [lit, setLit] = useState(0);
  useEffect(() => {
    const el = box.current!; const host = el.parentElement!;
    const measure = () => {
      const top = host.getBoundingClientRect().top + scrollY, h = host.scrollHeight;
      const ys = [...document.querySelectorAll<HTMLElement>("[data-vine]")].map((n) => n.getBoundingClientRect().top + scrollY - top + 24).filter((y) => y > 0 && y < h);
      // a gentle wave, crossing to a small leaf-curl at each bud
      let d = "M14 0", prev = 0; const buds: { y: number; x: number }[] = [];
      ys.forEach((y, i) => { const x = i % 2 ? 8 : 22, mid = (prev + y) / 2; d += ` C${i % 2 ? 26 : 4} ${mid.toFixed(0)} ${i % 2 ? 26 : 4} ${mid.toFixed(0)} ${x} ${y.toFixed(0)}`; buds.push({ y, x }); prev = y; });
      d += ` C14 ${(prev + h) / 2} 14 ${(prev + h) / 2} 14 ${h - 40}`;
      setShape({ h, d, buds });
    };
    measure(); const ro = new ResizeObserver(measure); ro.observe(host); addEventListener("load", measure);
    return () => { ro.disconnect(); removeEventListener("load", measure); };
  }, []);
  useEffect(() => {
    const p = path.current; if (!p || !shape.h) return;
    const len = p.getTotalLength(), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    p.style.strokeDasharray = `${len}`;
    let ticking = false;
    const update = () => {
      ticking = false;
      const host = box.current!.parentElement!, top = host.getBoundingClientRect().top, reach = still ? shape.h : Math.max(0, Math.min(shape.h, innerHeight * 0.62 - top));
      p.style.strokeDashoffset = `${len * (1 - reach / shape.h)}`;
      setLit(shape.buds.filter((b) => b.y <= reach).length);
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    update(); addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); };
  }, [shape]);
  return (
    <div ref={box} aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[max(6px,calc(50%-700px))] z-0 hidden w-8 xl:block">
      {shape.h > 0 && (
        <svg width="32" height={shape.h} viewBox={`0 0 32 ${shape.h}`} className="overflow-visible">
          <defs><linearGradient id="vine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fd35a" /><stop offset="0.6" stopColor="#9be07f" /><stop offset="1" stopColor="#e0b85c" /></linearGradient></defs>
          <path d={shape.d} fill="none" stroke="#6fd35a" strokeOpacity=".08" strokeWidth="1.5" />
          <path ref={path} d={shape.d} fill="none" stroke="url(#vine)" strokeWidth="1.8" strokeLinecap="round" className="oj-vine" />
          {shape.buds.map((b, i) => (
            <g key={i} transform={`translate(${b.x} ${b.y})`} className={i < lit ? "oj-bud is-lit" : "oj-bud"}>
              <path d="M0 0 C 7 -3 11 -9 12 -15 C 5 -13 1 -7 0 0Z" fill="#6fd35a" />
              <circle r="4.5" fill="#eaffdf" />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
