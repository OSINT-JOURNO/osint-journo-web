"use client";
// Small motion, site-wide: elements marked data-reveal rise into place as they scroll into view, and cards marked
// data-tilt lean towards the pointer. Nothing moves for people who ask for reduced motion.
// This sits in the layout, which stays mounted across client-side navigation, so it re-runs on every route change
// and also watches for elements added later; otherwise sections stay hidden after you come back to a page.
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function Motion() {
  const pathname = usePathname();
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const plain = still || !("IntersectionObserver" in window);
    const io = plain ? null : new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io!.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    const watch = () => document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((n) => (io ? io.observe(n) : n.classList.add("is-in")));
    watch();
    const mo = new MutationObserver(watch); mo.observe(document.body, { childList: true, subtree: true });
    // safety net: anything still hidden after a moment and already on screen is shown
    const t = setTimeout(() => document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((n) => { const r = n.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) n.classList.add("is-in"); }), 1200);
    const stopReveal = () => { io?.disconnect(); mo.disconnect(); clearTimeout(t); };
    if (still || !matchMedia("(pointer: fine)").matches) return stopReveal;
    const cards = [...document.querySelectorAll<HTMLElement>("[data-tilt]")];
    const on = (e: PointerEvent) => { const n = e.currentTarget as HTMLElement, r = n.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      n.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-3px)`; n.style.setProperty("--mx", `${(x + 0.5) * 100}%`); n.style.setProperty("--my", `${(y + 0.5) * 100}%`); };
    const off = (e: PointerEvent) => { (e.currentTarget as HTMLElement).style.transform = ""; };
    cards.forEach((n) => { n.addEventListener("pointermove", on); n.addEventListener("pointerleave", off); });
    return () => { stopReveal(); cards.forEach((n) => { n.removeEventListener("pointermove", on); n.removeEventListener("pointerleave", off); }); };
  }, [pathname]);
  return null;
}
