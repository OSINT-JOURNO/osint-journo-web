import Image from "next/image";
import Link from "next/link";
import { LINKS, NAV } from "@/lib/site";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#060a08]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" className="group flex items-center gap-3" aria-label="OSINT JOURNO, home">
          <Image src="/logo.png" alt="" width={34} height={34} className="rounded-md" priority />
          <span className="flex flex-col leading-none">
            <span className="font-display text-[17px] font-bold tracking-tight text-white">OSINT JOURNO</span>
            <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.28em] text-accent/80">OSINT · AI · Journalism</span>
          </span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 text-[13px] text-zinc-400 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-md px-3 py-2 transition-colors hover:bg-white/5 hover:text-white">{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={LINKS.gelert} className="hidden rounded-md border border-white/10 px-3.5 py-2 text-[13px] text-zinc-200 transition-colors hover:border-accent/60 hover:text-white sm:inline-block">Open Gelert</a>
          <a href={`mailto:${LINKS.email}`} className="rounded-md bg-accent px-3.5 py-2 text-[13px] font-semibold text-black transition-colors hover:bg-white">Pitch us</a>
        </div>
      </div>
      <nav aria-label="Main, small screens" className="flex gap-1 overflow-x-auto border-t border-white/5 px-3 py-1.5 text-[12px] text-zinc-400 lg:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="shrink-0 rounded px-2.5 py-1 hover:bg-white/5 hover:text-white">{n.label}</Link>
        ))}
      </nav>
    </header>
  );
}
