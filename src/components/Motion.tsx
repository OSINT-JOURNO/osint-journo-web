"use client";
// Small motion, site-wide: elements marked data-reveal rise into place as they scroll into view, and cards marked
// data-tilt lean towards the pointer. Nothing moves for people who ask for reduced motion.
import { useEffect } from "react";

export default function Motion() {
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reveal = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
    if (still || !("IntersectionObserver" in window)) { reveal.forEach((n) => n.classList.add("is-in")); }
    else {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
      reveal.forEach((n) => io.observe(n));
    }
    if (still || !matchMedia("(pointer: fine)").matches) return;
    const cards = [...document.querySelectorAll<HTMLElement>("[data-tilt]")];
    const on = (e: PointerEvent) => { const n = e.currentTarget as HTMLElement, r = n.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      n.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-3px)`; n.style.setProperty("--mx", `${(x + 0.5) * 100}%`); n.style.setProperty("--my", `${(y + 0.5) * 100}%`); };
    const off = (e: PointerEvent) => { (e.currentTarget as HTMLElement).style.transform = ""; };
    cards.forEach((n) => { n.addEventListener("pointermove", on); n.addEventListener("pointerleave", off); });
    return () => cards.forEach((n) => { n.removeEventListener("pointermove", on); n.removeEventListener("pointerleave", off); });
  }, []);
  return null;
}
