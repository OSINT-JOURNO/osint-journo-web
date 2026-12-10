"use client";
// A before/after slider: drag, click or use the arrow keys to move the divide between two satellite images.
import { useState } from "react";

export default function BeforeAfter({ before, after, beforeLabel, afterLabel, alt }: { before: string; after: string; beforeLabel: string; afterLabel: string; alt: string }) {
  const [pos, setPos] = useState(55);
  const at = (e: React.PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); setPos(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100))); };
  return (
    <div className="relative aspect-square w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-xl border border-white/10"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); at(e); }} onPointerMove={(e) => { if (e.buttons) at(e); }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={after} alt={alt} className="absolute inset-0 h-full w-full object-cover [image-rendering:pixelated]" draggable={false} />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={before} alt="" className="h-full w-full object-cover [image-rendering:pixelated]" draggable={false} />
      </div>
      <span className="absolute left-3 top-3 rounded bg-black/75 px-2 py-1 text-[11px] font-semibold text-white">{beforeLabel}</span>
      <span className="absolute right-3 top-3 rounded bg-[#d43a40] px-2 py-1 text-[11px] font-semibold text-white">{afterLabel}</span>
      <div className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${pos}%` }} />
      <button type="button" aria-label="Move the divide between the before and after images" role="slider" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)}
        onKeyDown={(e) => { if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5)); if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5)); }}
        className="absolute top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-black shadow-lg" style={{ left: `${pos}%` }}>‹›</button>
    </div>
  );
}
