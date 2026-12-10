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
    // Reveal anything whose top has reached the lower part of the screen, including everything above it. A jump to a
    // section (a nav button, a #link, coming back to a page) therefore never leaves the sections it skipped hidden.
    const check = () => document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((n) => { if (still || n.getBoundingClientRect().top < innerHeight * 0.92) n.classList.add("is-in"); });
    let queued = false;
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; check(); }); } };
    check(); addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); addEventListener("hashchange", onScroll);
    const mo = new MutationObserver(onScroll); mo.observe(document.body, { childList: true, subtree: true });
    const t = setTimeout(check, 400);
    const stopReveal = () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); removeEventListener("hashchange", onScroll); mo.disconnect(); clearTimeout(t); };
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
