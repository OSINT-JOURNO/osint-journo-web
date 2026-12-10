import type { Metadata } from "next";
import Image from "next/image";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Icon from "@/components/Icon";
import { LINKS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Team",
  description: "The people behind OSINT JOURNO: investigation, engineering and security.",
  alternates: { canonical: "https://osintjourno.com/team" },
};

const TEAM = [
  {
    name: "Dipti Yadav",
    role: "Chief Investigation Officer",
    image: "/team/dipti.jpg",
    text: "OSINT journalist. Leads OSINT JOURNO's investigations and builds its open-source tools, including Gelert and OSINT Expo. Formerly an OSINT reporter at India Today, with 80+ bylined stories; spoke at the SANS OSINT Summit 2025.",
    focus: ["Geolocation and satellite imagery", "Ship and aircraft tracking", "Sanctions and corporate records", "AI tools for verification"],
    links: [["LinkedIn", "https://www.linkedin.com/in/dydiptiyadav07/", "linkedin"], ["GitHub", LINKS.githubDipti, "github"], ["Portfolio", LINKS.portfolioDipti, "globe"]],
  },
  {
    name: "Vivek Yadav",
    role: "Chief Information Security Officer",
    image: "/team/vivek.jpg",
    text: "Performs continuous security testing powered by OSINT insights.",
    focus: ["Security testing", "OSINT for security"],
    links: [["LinkedIn", "https://www.linkedin.com/in/vyvivekyadav04/", "linkedin"]],
  },
  {
    name: "Madhav Yadav",
    role: "Chief Technology Officer",
    image: "/team/madhav.jpg",
    text: "Architects resilient infrastructure for real-world threats.",
    focus: ["Infrastructure", "Engineering"],
    links: [["LinkedIn", "https://linkedin.com/in/mymadhavyadav07", "linkedin"]],
  },
] as const;

export default function TeamPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#060a08] font-sans text-zinc-300 antialiased selection-lime">
      <div aria-hidden="true" className="oj-bg pointer-events-none fixed inset-0 z-0" />
      <SiteHeader />
      <main className="relative z-10 mx-auto max-w-7xl px-5 pb-24 pt-16 sm:px-8">
        <p className="oj-kicker">Team</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl">
          The people behind the <span className="oj-gradient-text">signal.</span>
        </h1>
        <p className="oj-lede">Investigation, engineering and security, working with journalists and newsrooms across the world.</p>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {TEAM.map((m) => (
            <article key={m.name} className="oj-card flex flex-col">
              <div className="overflow-hidden rounded-xl border border-white/5">
                <Image src={m.image} alt={`Portrait of ${m.name}`} width={750} height={750} className="aspect-square w-full object-cover" />
              </div>
              <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-accent">{m.role}</p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-white">{m.name}</h2>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-400">{m.text}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {m.focus.map((f) => <li key={f} className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-zinc-400">{f}</li>)}
              </ul>
              <div className="mt-5 flex flex-wrap gap-4 border-t border-white/5 pt-4 text-sm">
                {m.links.map(([label, href, icon]) => (
                  <a key={label} href={href} className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-accent"><Icon name={icon} /> {label}</a>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-5 rounded-2xl border border-accent/20 bg-accent/[0.06] p-8 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">Have a task for us?</h2>
            <p className="mt-1 text-sm text-zinc-400">Dashboards, guides, courses, training, graphics, tools or an investigation: pitch us.</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href="/#pitch" className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-black hover:bg-white"><Icon name="send" /> Send a pitch</a>
            <span className="text-sm text-zinc-400">or write to <a className="text-accent hover:text-white" href={`mailto:${LINKS.email}`}>{LINKS.email}</a></span>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
