import Image from "next/image";
import Link from "next/link";
import { LINKS, NAV } from "@/lib/site";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#060a08]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" className="group flex items-center gap-3" aria-label="OSINT JOURNO, home">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-accent/30 bg-accent/10 shadow-[0_0_20px_rgba(111,211,90,.4)] transition-shadow duration-300 group-hover:shadow-[0_0_24px_rgba(111,211,90,.6)]"><Image src="/logo.png" alt="" width={40} height={40} className="rounded-md" priority /></span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[19px] font-bold tracking-tight text-white">OSINT JOURNO</span>
            <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.28em] text-accent/80 whitespace-nowrap">OSINT · AI · Journalism</span>
          </span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 text-[15px] font-medium text-zinc-300 xl:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-md px-3 py-2 transition-colors hover:bg-white/5 hover:text-white whitespace-nowrap">{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={LINKS.gelert} className="hidden rounded-md border border-white/10 px-4 py-2.5 text-[14px] font-medium text-zinc-200 transition-colors hover:border-accent/60 hover:text-white sm:inline-block whitespace-nowrap">Open Gelert</a>
          <Link href="/#pitch" className="rounded-md bg-accent px-4 py-2.5 text-[14px] font-semibold text-black transition-colors hover:bg-white whitespace-nowrap">Pitch us</Link>
        </div>
      </div>
      <nav aria-label="Main, small screens" className="flex gap-1 overflow-x-auto border-t border-white/5 px-3 py-1.5 text-[13.5px] font-medium text-zinc-300 xl:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="shrink-0 rounded px-3 py-1.5 hover:bg-white/5 hover:text-white">{n.label}</Link>
        ))}
      </nav>
    </header>
  );
}
