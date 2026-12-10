import Image from "next/image";
import Link from "next/link";
import { LINKS } from "@/lib/site";
import Icon from "./Icon";

const COLS = [
  { title: "Build", links: [["Gelert", LINKS.gelert], ["OSINT Expo", LINKS.expo], ["OSINT Globe", LINKS.globe], ["Agent pack", LINKS.agentPack], ["Hugging Face", LINKS.hfOrg]] },
  { title: "Read", links: [["Substack", LINKS.substack], ["Investigations", LINKS.blog], ["Instagram", LINKS.instagram]] },
  { title: "Code", links: [["OSINT JOURNO on GitHub", LINKS.githubOrg], ["Dipti Yadav on GitHub", LINKS.githubDipti], ["Tools collection", LINKS.hfCollection]] },
  { title: "Organisation", links: [["Team", "/team"], ["Verify a certificate", "/verify-certificate"], ["Privacy policy", "/privacy-policy"], ["Terms of use", "/terms-of-use"]] },
] as const;

export default function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-white/5 bg-black/60">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <div className="mb-4 flex items-center gap-2.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-accent/30 bg-accent/10 shadow-[0_0_18px_rgba(111,211,90,.35)]"><Image src="/logo.png" alt="" width={36} height={36} className="rounded" /></span>
              <span className="font-display font-bold text-white">OSINT JOURNO</span>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-zinc-500">
              Open-source investigation and AI tools for journalism. We teach, we build, and we investigate.
            </p>
            <a href={`mailto:${LINKS.email}`} className="mt-5 inline-flex items-center gap-2 text-sm text-accent hover:text-white">
              <Icon name="mail" /> {LINKS.email}
            </a>
            <div className="mt-5 flex gap-4 text-zinc-500">
              <a href={LINKS.instagram} aria-label="Instagram" className="hover:text-accent"><Icon name="instagram" /></a>
              <a href={LINKS.linkedin} aria-label="LinkedIn" className="hover:text-accent"><Icon name="linkedin" /></a>
              <a href={LINKS.x} aria-label="X" className="hover:text-accent"><Icon name="twitter" /></a>
              <a href={LINKS.githubOrg} aria-label="GitHub" className="hover:text-accent"><Icon name="github" /></a>
              <a href={LINKS.substack} aria-label="Substack" className="hover:text-accent"><Icon name="newspaper" /></a>
            </div>
          </div>
          {COLS.map((c) => (
            <div key={c.title}>
              <h2 className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">{c.title}</h2>
              <ul className="space-y-2.5 text-sm text-zinc-500">
                {c.links.map(([label, href]) => (
                  <li key={label}>{href.startsWith("/") ? <Link href={href} className="hover:text-white">{label}</Link> : <a href={href} className="hover:text-white">{label}</a>}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/5 pt-6 text-xs text-zinc-600 sm:flex-row">
          <p>© {new Date().getFullYear()} OSINT JOURNO. Our tools and datasets are free and openly licensed.</p>
          <p>Every result our tools give is a lead to confirm, not a conclusion.</p>
        </div>
      </div>
    </footer>
  );
}
