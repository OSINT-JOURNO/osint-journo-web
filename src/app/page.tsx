import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PitchForm from "@/components/PitchForm";
import Icon from "@/components/Icon";
import { LINKS } from "@/lib/site";
import HeroTree from "@/components/HeroTree";
import ScrollVine from "@/components/ScrollVine";
import PitchFireflies from "@/components/PitchFireflies";
import Roots from "@/components/Roots";
import BeforeAfter from "@/components/BeforeAfter";

export const revalidate = 3600; // the Substack list is fetched again at most once an hour

// ---------------------------------------------------------------- the latest from Substack
type Post = { title: string; link: string; date: string; image?: string; summary?: string };
const FALLBACK_POSTS: Post[] = [
  { title: "Check before you conclude: meet Gelert, all our free OSINT tools on one page", link: "https://osintjourno.substack.com/p/check-before-you-conclude-meet-gelert", date: "2026-12-10", image: "/work/gelert-banner.jpg" },
  { title: "I vibe-coded an OSINT game in a week. Then I fact-checked every word of it.", link: "https://osintjourno.substack.com/p/i-vibe-coded-an-osint-game-in-a-week", date: "2026-11-25" },
  { title: "Follow the Drone: A Field Guide to UAV OSINT", link: "https://osintjourno.substack.com/p/follow-the-drone-a-field-guide-to", date: "2026-11-17" },
];
const decode = (s: string) => s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&#x27;|&rsquo;/g, "’").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/<[^>]+>/g, "").trim();
async function getPosts(): Promise<Post[]> {
  try {
    const res = await fetch(`${LINKS.substack}/feed`, { next: { revalidate: 3600 } });
    if (!res.ok) return FALLBACK_POSTS;
    const xml = await res.text();
    const posts = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
      const pick = (tag: string) => (new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(it) || [, ""])[1];
      const link = decode(pick("link"));
      return { title: decode(pick("title")), link, date: new Date(decode(pick("pubDate"))).toISOString().slice(0, 10), summary: decode(pick("description")).slice(0, 180),
        image: (/<enclosure[^>]*url="([^"]+)"/.exec(it) || [, undefined])[1] };
    }).filter((p) => p.title && /^https:\/\/osintjourno\.substack\.com\//.test(p.link) && !/^welcome to/i.test(p.title));
    return posts.length ? posts.slice(0, 3) : FALLBACK_POSTS;
  } catch {
    return FALLBACK_POSTS;
  }
}
const nice = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

// ---------------------------------------------------------------- content
const STATS = [
  ["15", "browser tools in Gelert"],
  ["10", "country source guides"],
  ["1,757", "checked public-record sources"],
  ["85", "state-linked vessels, sourced"],
];

const TOOLS = [
  { name: "Ship spotter", icon: "ship", text: "Finds ships in high-resolution satellite images and shortlists their likely types. A detection model we trained, running in the browser.", tag: "AI model", links: [["Try it", "https://huggingface.co/spaces/Ghongha007/ship-spotter"], ["Code", "https://github.com/Ghongha007/ship-spotter"]] },
  { name: "Plane spotter", icon: "plane", text: "Finds aircraft in high-resolution satellite images and suggests a role to check: civil by size, military transport or combat aircraft. A detection model we trained, running in the browser.", tag: "AI model", links: [["Try it", "https://huggingface.co/spaces/Ghongha007/plane-spotter"], ["Code", "https://github.com/Ghongha007/plane-spotter"]] },
  { name: "Damage spotter", icon: "house", text: "Compares before and after satellite images of a natural disaster and marks each building's likely damage level. A model we trained, running in the browser. Not for conflicts.", tag: "AI model", links: [["Try it", "https://huggingface.co/spaces/Ghongha007/damage-spotter"], ["Code", "https://github.com/Ghongha007/damage-spotter"]] },
  { name: "Groundline", icon: "file-check-2", text: "Checks every sentence of a draft or AI summary against its sources: changed numbers, invented quotes, overstated claims.", tag: "AI accuracy", links: [["Try it", "https://huggingface.co/spaces/Ghongha007/groundline"], ["Code", "https://github.com/Ghongha007/groundline"]] },
  { name: "aitrace", icon: "scan-search", text: "Reads Content Credentials (C2PA) and AI generator settings from an image or video. Metadata triage, not a deepfake detector.", tag: "AI media", links: [["Try it", "https://huggingface.co/spaces/Ghongha007/aitrace"], ["Code", "https://github.com/Ghongha007/aitrace"]] },
  { name: "ID decoder", icon: "hash", text: "What a ship or aircraft code says: MMSI, IMO, call sign, ICAO hex, registration or squawk, each fact with its official source.", tag: "Maritime · aviation", links: [["Try it", "https://huggingface.co/spaces/Ghongha007/id-decoder"], ["Code", "https://github.com/Ghongha007/id-decoder"]] },
  { name: "Video keyframes", icon: "clapperboard", text: "Pulls the sharpest frame from each scene of a video, ready for reverse image search. Old footage passed off as new is caught this way.", tag: "Verification", links: [["Try it", "https://huggingface.co/spaces/Ghongha007/video-keyframes"], ["Code", "https://github.com/Ghongha007/video-keyframes"]] },
  { name: "Photo time check", icon: "sun", text: "When could this photo have been taken? Tests a claimed time against the file's metadata and where its shadows put the sun.", tag: "Chronolocation", links: [["Try it", "https://huggingface.co/spaces/Ghongha007/photo-time-check"], ["Code", "https://github.com/Ghongha007/photo-time-check"]] },
  { name: "China state vessels", icon: "anchor", text: "An open, sourced list of 85 Chinese state-linked vessels: research and survey ships, PLA ships, coast guard cutters and boats named as maritime militia. Every row cites its sources.", tag: "Dataset", links: [["Browse it", "https://huggingface.co/datasets/OSINT-JOURNO/china-state-vessels"], ["Code", "https://github.com/OSINT-JOURNO/china-state-vessels"]] },
  { name: "osint-visuals", icon: "map", text: "Agent skills that turn evidence into graphics: ship and flight tracks that flag signal gaps, shadow diagrams, 3D scenes, source-linked networks.", tag: "Graphics", links: [["Gallery and code", "https://github.com/Ghongha007/osint-visuals"]] },
];

const VISUALS = [
  { title: "Track maps", text: "Ship and flight tracks that flag signal gaps, impossible jumps and vessels meeting at sea.", src: "/visuals/track-map.jpg", alt: "An animated track map flagging a 31-hour signal gap and two tankers side by side", href: "https://github.com/Ghongha007/osint-visuals", demo: true, wide: true },
  { title: "3D scene dioramas", text: "Where a video was filmed from, with the camera's view over real buildings.", src: "/visuals/scene-diorama.jpg", alt: "A 3D diorama of a town square showing a camera position and its view", href: "https://github.com/Ghongha007/osint-visuals", demo: true, wide: false },
  { title: "Shadow diagrams", text: "Does a claimed time fit the shadows? The sun's path, drawn to scale.", src: "/visuals/shadow-diagram.jpg", alt: "A shadow diagram comparing a measured shadow with the sun's path", href: "https://github.com/Ghongha007/osint-visuals", demo: true, wide: false },
  { title: "Locator maps", text: "Where it happened, at a glance: the place, its region and the scale, with every boundary sourced.", src: "/visuals/locator-map.jpg", alt: "A locator map marking Beira on the coast of Mozambique", href: "https://github.com/Ghongha007/osint-visuals", demo: true, wide: true },
];

const SERVICES = [
  { icon: "layout-dashboard", title: "Custom dashboards", text: "A workbench built around your desk's beat: the checks you run most, your data, your case log. Like Gelert, made for you." },
  { icon: "graduation-cap", title: "Guides and courses", text: "Field guides and courses written for your team, from first steps to satellite imagery, ship tracking and AI verification." },
  { icon: "users", title: "Newsroom training", text: "Workshops for journalists and researchers, online or in person, built on real cases and the tools you'll keep using." },
  { icon: "clapperboard", title: "Graphics and animations", text: "Evidence graphics and explainer animations: track maps, shadow diagrams, 3D scenes, before-and-after imagery, every one sourced." },
  { icon: "terminal", title: "Command-line tools", text: "Small, reliable tools and automations for the work you repeat: scraping public records, turning exports into networks, batch checks." },
  { icon: "bot", title: "AI skills and agents", text: "Skills and tools that teach your AI agents your desk's checks and rules, so they look things up instead of guessing, and log every step." },
  { icon: "scroll-text", title: "Interactive story pages", text: "Scroll stories, explorable maps and before-and-after sliders that carry their sources, ready to embed beside your reporting." },
  { icon: "search", title: "Commissioned investigations", text: "An open-source investigation or story for your outlet, reported from public data, with a method you can publish beside it." },
];

const INVESTIGATIONS: { title: string; where: string; tags: string[]; href: string; image?: string; text: string; sources: string[] }[] = [
  { title: "OSINT Analysis Reveals Manipur's PLA Using Chinese-Origin Anti-Drone Jammers", where: "OSINT JOURNO", tags: ["Conflict", "Drones", "Video analysis"], href: `${LINKS.blog}/article/manipur-pla-anti-drone-jammers`, image: "https://raw.githubusercontent.com/OSINT-JOURNO/OJ-Blog/refs/heads/main/blog/public/images/manipur-pla.png",
    text: "Equipment visible in insurgent-released footage from Operation Lang-Ol points to anti-drone signal jammers of Chinese origin along the Indo–Myanmar border.", sources: ["Released footage", "Equipment ID", "Past reporting"] },
  { title: "ReALCRaft Portal Exposes Sensitive Fishermen Data", where: "OSINT JOURNO", tags: ["Maritime", "Data security"], href: `${LINKS.blog}/article/realcraft-portal-fishermen-data-leak`, image: "https://raw.githubusercontent.com/OSINT-JOURNO/OJ-Blog/refs/heads/main/blog/public/images/img16.png",
    text: "A registration number painted on a hull and posted on Instagram was enough to pull a fishing-boat owner's name, address and engine number from a government portal.", sources: ["Government portal", "Instagram posts", "Hull numbers"] },
  { title: "A Drone Strike Exposes Russian Shadow Fleet's Covert Network", where: "NWS Facts", tags: ["Sanctions", "Shipping"], href: "https://www.nwsfacts.com/osint/shadow-fleet-in-the-crosshairs-a-drone-strike-exposes-a-global-sanctions-evasion-network",
    text: "A shadow-fleet tanker traced through salvors, paper companies and flag changes to a shell firm moving sanctioned crude.", sources: ["Ship tracking", "Company records", "Flag registries"] },
  { title: "Sunlight Under Sanctions: the Foreign Network Powering Iran's Solar Rise", where: "NWS Facts", tags: ["Sanctions", "Corporate records"], href: "https://www.nwsfacts.com/osint/sunlight-under-sanctions-the-foreign-network-powering-irans-solar-rise",
    text: "Company records and trade data follow the foreign suppliers behind Iran's solar build-out.", sources: ["Company records", "Trade data"] },
];

export default async function Home() {
  const posts = await getPosts();
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#060a08] font-sans text-zinc-300 antialiased selection-lime">
      <div aria-hidden="true" className="oj-bg pointer-events-none fixed inset-0 z-0" />
      <SiteHeader />

      <main className="relative z-10">
        <ScrollVine />
        {/* ------------------------------------------------ hero */}
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" /> New: Gelert, every tool on one page
            </p>
            <h1 className="mt-6 font-display text-[2.6rem] font-semibold leading-[1.04] tracking-tight text-white sm:text-6xl">
              Open-source investigation, <span className="oj-gradient-text">built for the age of AI.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              OSINT JOURNO teaches open-source investigation, builds free AI-assisted tools for journalists, and works with newsrooms around the world on investigations, training and custom builds.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href={LINKS.gelert} className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-white">
                <Icon name="search-check" /> Open Gelert
              </a>
              <a href={LINKS.expo} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-medium text-white transition-colors hover:border-accent/60">
                <Icon name="gamepad-2" /> Play OSINT Expo
              </a>
              <Link href="/#services" className="inline-flex items-center gap-2 px-2 py-3 text-sm font-medium text-zinc-300 hover:text-accent">
                Work with us <Icon name="arrow-right" />
              </Link>
            </div>
            <dl className="mt-12 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {STATS.map(([n, l]) => (
                <div key={l} className="border-l border-white/10 pl-3">
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-display text-2xl font-semibold text-white">{n}</dd>
                  <dd className="mt-0.5 text-[12px] leading-snug text-zinc-500">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* the tree of what we do: hover the branches, click a skill */}
          <div className="relative">
            <div className="oj-glow absolute inset-6 -z-10" aria-hidden="true" />
            <HeroTree />
          </div>
        </section>

        {/* ------------------------------------------------ what we do */}
        <section className="relative overflow-hidden border-y border-white/5 bg-white/[0.015]">
          <div className="relative mx-auto grid max-w-7xl gap-px px-5 sm:px-8 md:grid-cols-3">
            {[
              ["graduation-cap", "We teach", "Free field guides, a 3D game that teaches by doing, and training for journalists and newsrooms: from first searches to satellite imagery, ship tracking and AI verification."],
              ["cpu", "We build", "Open-source tools that run in the browser and keep files on your computer, AI models we train ourselves, open datasets, and skills that teach AI agents to verify carefully."],
              ["newspaper", "We investigate", "Open-source investigations into conflict, sanctions, shipping and surveillance, with the method shown, for our own channels and for partner outlets."],
            ].map(([icon, title, text]) => (
              <div key={title} data-reveal className="py-10 md:px-8 md:first:pl-0 md:last:pr-0">
                <Icon name={icon} className="text-2xl text-accent" />
                <h2 className="mt-4 font-display text-xl font-semibold text-white">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------ flagships */}
        <section id="build" data-vine className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 lg:py-28">
          <div data-reveal><p className="oj-kicker">What we&apos;ve built</p>
          <h2 className="oj-h2">Free tools for checking what you see.</h2>
          <p className="oj-lede">Each one runs in your browser, keeps your files on your computer, and says plainly what it can&apos;t prove.</p></div>

          <div className="mt-12 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
            <a data-reveal data-tilt href={LINKS.gelert} className="oj-card group lg:row-span-2">
              <div className="overflow-hidden rounded-lg border border-white/5"><Image src="/work/gelert-case.jpg" alt="Gelert with a ship-spotter result open and the case file beside it" width={1200} height={750} className="w-full transition-transform duration-700 group-hover:scale-[1.02]" /></div>
              <div className="mt-6 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-accent"><Icon name="sparkles" /> Flagship · new</div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">Gelert: check before you conclude</h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Fifteen verification tools on one page. Drop a photo, a video, a satellite image or a document once and pass it from tool to tool. Paste a ship code, an IP address, a hash or coordinates and it opens the right one. Map who and what is linked, with a source for every link. Save each check to a case file with its hash, and export a report. An agent pack gives the same checks to AI agents.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent">gelert.osintjourno.com <Icon name="arrow-up-right" /></span>
            </a>
            <a data-reveal data-tilt href={LINKS.expo} className="oj-card group">
              <div className="grid grid-cols-2 gap-2 overflow-hidden rounded-lg">
                <Image src="/work/expo-the-hall.jpg" alt="Inside OSINT Expo: the hall with the timeline of investigations" width={1200} height={675} className="h-full w-full rounded object-cover" />
                <Image src="/work/expo-lesson-geolocation.jpg" alt="A geolocation lesson inside OSINT Expo" width={1200} height={675} className="h-full w-full rounded object-cover" />
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-white">OSINT Expo</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">A free 3D game you walk around in your browser: ten stalls, hands-on labs, a case to solve, CTFs and talks. Open-source investigation, learned by doing.</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent">Play it <Icon name="arrow-up-right" /></span>
            </a>
            <a data-reveal data-tilt href={LINKS.globe} className="oj-card group">
              <div className="overflow-hidden rounded-lg"><Image src="/work/osint-globe.jpg" alt="The OSINT Globe, with ten countries that have source lists highlighted" width={1000} height={562} className="w-full" /></div>
              <h3 className="mt-5 font-display text-xl font-semibold text-white">OSINT Globe</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">Pick a country, get its checked list of public records: company registers, courts, procurement, sanctions. Ten countries and 1,757 sources so far, every link dated.</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent">Open the globe <Icon name="arrow-up-right" /></span>
            </a>
          </div>

          <div className="mt-16 flex flex-wrap items-end justify-between gap-4">
            <h3 className="font-display text-xl font-semibold text-white">The tools inside, each also on its own</h3>
            <div className="flex gap-4 text-sm">
              <a href={LINKS.hfCollection} className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-accent">Hugging Face <Icon name="arrow-up-right" /></a>
              <a href={LINKS.githubOrg} className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-accent">GitHub <Icon name="arrow-up-right" /></a>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TOOLS.map((t, i) => (
              <div key={t.name} data-reveal data-tilt className={`${TOOLS.length % 4 === 2 && i >= TOOLS.length - 2 ? "lg:col-span-2 " : ""}group flex flex-col rounded-xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-accent/40`}>
                <div className="flex items-center justify-between">
                  <span className="oj-sprout grid h-9 w-9 place-items-center rounded-lg bg-accent/10 text-accent"><Icon name={t.icon} className="text-lg" /></span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">{t.tag}</span>
                </div>
                <h4 className="mt-4 font-semibold text-white">{t.name}</h4>
                <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-zinc-400">{t.text}</p>
                <div className="mt-4 flex gap-4 text-[13px]">
                  {t.links.map(([l, h]) => <a key={l} href={h} className="font-medium text-accent hover:text-white">{l}</a>)}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------ OSINT + AI */}
        <section id="ai" data-vine className="relative scroll-mt-24 overflow-hidden border-y border-white/5 bg-gradient-to-b from-accent/[0.05] to-transparent">
          <div className="oj-mist" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
            <div>
              <p className="oj-kicker">OSINT + AI</p>
              <h2 className="oj-h2">AI that speeds up the checking, never replaces it.</h2>
              <p className="oj-lede">We build AI into open-source investigation where it helps, test where it fails, and keep a person responsible for every claim.</p>
              <ul className="mt-8 space-y-5">
                {[
                  ["brain-circuit", "Models we train ourselves", "Ship spotter, Plane spotter and Damage spotter are models we trained on satellite imagery and shrank to run in a browser tab, with their test scores and weak spots published."],
                  ["bot", "Tools for AI agents", "Gelert's agent pack, osint-skills and verify-mcp give AI agents real checks to call and rules to follow, so answers are looked up, not guessed, and every step is logged."],
                  ["shield-check", "Checking what AI writes", "Groundline checks a draft or AI summary sentence by sentence against its sources. aitrace reads what a file declares about AI generation."],
                  ["scale", "Ground rules", "No AI used to identify private people. No model guess reported as proof. Every result is a lead for a person to confirm."],
                ].map(([icon, title, text]) => (
                  <li key={title} className="flex gap-4">
                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-accent/20 bg-accent/10 text-accent"><Icon name={icon} /></span>
                    <div><h3 className="font-semibold text-white">{title}</h3><p className="mt-1 text-sm leading-relaxed text-zinc-400">{text}</p></div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid content-start gap-5">
              <div className="overflow-hidden rounded-xl border border-white/10"><Image src="/work/ship-spotter.jpg" alt="Ship spotter's boxes around warships at a naval base in a public-domain aerial image" width={1000} height={562} className="w-full" /></div>
              <div className="grid grid-cols-2 gap-5">
                <div className="overflow-hidden rounded-xl border border-white/10"><Image src="/work/osint-visuals.jpg" alt="An animated vessel track flagging a signal gap, made with osint-visuals (invented demo data)" width={1000} height={562} className="w-full" /></div>
                <div className="overflow-hidden rounded-xl border border-white/10"><Image src="/work/plane-spotter.jpg" alt="Plane spotter's boxes around four C-130 transport aircraft at Davis-Monthan Air Force Base in a public-domain aerial image, with one false box on a roof" width={1000} height={562} className="w-full" /></div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/40 p-5 font-mono text-[12px] leading-relaxed text-zinc-400">
                <span className="text-zinc-600"># give your AI agent the same checks</span><br />
                <span className="text-accent">/plugin</span> marketplace add OSINT-JOURNO/gelert<br />
                <span className="text-accent">/plugin</span> install gelert@osint-journo
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------ visual storytelling */}
        <section id="visuals" data-vine className="relative scroll-mt-24 overflow-hidden border-y border-white/5 bg-[#070c0a]">
          <div className="oj-mist" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
            <div data-reveal className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="oj-kicker">Visual storytelling</p>
                <h2 className="oj-h2">We turn evidence into graphics people can follow.</h2>
                <p className="oj-lede">Track maps that show a ship going dark. Shadow diagrams that test a claimed time. 3D scenes of where a video was filmed. Every graphic carries its sources, and we build them for your stories too.</p>
              </div>
              <Link href="/#pitch" className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-black hover:bg-white"><Icon name="pen-tool" /> Commission a graphic</Link>
            </div>
            <div className="mt-12 grid items-start gap-5 lg:grid-cols-[1fr_1.35fr]">
              <div className="grid gap-5">
              <figure data-reveal className="oj-card">
                <BeforeAfter before="/visuals/lahaina-before.jpg" after="/visuals/lahaina-after.jpg" beforeLabel="Before · 29 Jul 2023" afterLabel="After · 18 Aug 2023" alt="Satellite images of Lahaina, Maui, before and after the August 2023 wildfire" />
                <figcaption className="mt-4">
                  <span className="font-display text-lg font-semibold text-white">Before and after: Lahaina, Maui</span>
                  <span className="mt-1 block text-[13px] leading-relaxed text-zinc-400">Drag the divide. 30 m satellite images, so single buildings aren&apos;t visible. Imagery: NASA HLS (Sentinel-2) via NASA GIBS; contains modified Copernicus Sentinel data 2023.</span>
                </figcaption>
              </figure>
              <a href="https://github.com/Ghongha007/osint-visuals" data-reveal data-tilt className="group overflow-hidden rounded-xl border border-white/[0.08] bg-black/30">
                <Image src="/visuals/scroll-story.jpg" alt="A scroll story: a map of Lahaina beside a satellite image, with a caption explaining resolution" width={1000} height={458} className="aspect-[16/8] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                <div className="p-4"><h3 className="font-semibold text-white group-hover:text-accent">Scroll stories</h3><p className="mt-1 text-[13px] leading-relaxed text-zinc-400">A story that moves as the reader scrolls: map, imagery and captions, each step sourced.</p></div>
              </a>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {VISUALS.map((v, i) => (
                  <a key={v.title} href={v.href} data-reveal data-tilt style={{ ["--d" as string]: `${(i % 2) * 0.08}s` }} className={`group overflow-hidden rounded-xl border border-white/[0.08] bg-black/30 ${v.wide ? "sm:col-span-2" : ""}`}>
                    <div className="relative overflow-hidden">
                      <Image src={v.src} alt={v.alt} width={1000} height={v.wide ? 562 : 625} className={`w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${v.wide ? "aspect-[16/8] object-[50%_55%]" : "aspect-[4/3] object-top"}`} />
                      {v.demo && <span className="absolute right-2 top-2 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-zinc-300">Demo data</span>}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-white group-hover:text-accent">{v.title}</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-zinc-400">{v.text}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
            <a id="kit" href={LINKS.kit} data-reveal data-tilt className="oj-card group mt-12 block scroll-mt-28">
              <div className="grid items-center gap-6 lg:grid-cols-[1.3fr_1fr]">
              <div className="overflow-hidden rounded-lg border border-white/5"><Image src="/work/explainer-kit.jpg" alt="The Explainer Kit page: a glowing 3D globe beside the headline Explainer videos from one text file" width={1200} height={705} className="w-full transition-transform duration-700 group-hover:scale-[1.02]" /></div>
              <div>
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-accent"><Icon name="clapperboard" /> New · Explainer Kit</div>
                <h3 className="mt-2 font-display text-2xl font-semibold text-white">Explainer videos from one text file</h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">Write your story in plain words and the kit makes the video on your own laptop: glowing maps, 3D globes, terrain fly-overs, hand-drawn data, a free local voice and captions timed to every word. Vertical for Reels and Shorts, or landscape for YouTube. It comes with a Claude Code skill.</p>
                <div className="mt-4 flex flex-wrap gap-2 text-[12px] font-medium">
                  <span className="rounded-full border border-white/10 px-3 py-1 text-zinc-300">Free: 16 visuals</span>
                  <span className="rounded-full border border-accent/40 px-3 py-1 text-accent">Pro: ₹1,999 once, no subscription</span>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-zinc-300">Custom for newsrooms</span>
                </div>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent">kit.osintjourno.com <Icon name="arrow-up-right" /></span>
              </div>
              </div>
            </a>
            <p className="mt-8 text-sm text-zinc-500">Made with <a href="https://github.com/Ghongha007/osint-visuals" className="text-accent hover:text-white">osint-visuals</a>, our open-source agent skills for evidence graphics, plus the scenes and animations of <a href={LINKS.expo} className="text-accent hover:text-white">OSINT Expo</a>.</p>
          </div>
        </section>

        {/* ------------------------------------------------ services */}
        <section id="services" data-vine className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 lg:py-28">
          <p className="oj-kicker">Work with us</p>
          <h2 className="oj-h2">Pitch us a task. We&apos;ll build it, teach it or investigate it.</h2>
          <p className="oj-lede">Our tools stay free. For newsrooms, NGOs, universities and companies anywhere in the world, we take on paid work:</p>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s, i) => (
              <div key={s.title} data-reveal data-tilt style={{ ["--d" as string]: `${(i % 4) * 0.07}s` }} className="group rounded-xl border border-white/[0.07] bg-white/[0.02] p-6">
                <span className="oj-sprout inline-block"><Icon name={s.icon} className="text-2xl text-accent" /></span>
                <h3 className="mt-4 font-display text-lg font-semibold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{s.text}</p>
              </div>
            ))}
          </div>
          <div id="pitch" className="relative mt-10 grid scroll-mt-24 gap-10 overflow-hidden rounded-2xl border border-accent/20 bg-gradient-to-br from-accent/[0.08] via-transparent to-transparent p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr]">
            <PitchFireflies />
            <div className="relative">
              <h3 className="font-display text-2xl font-semibold text-white">Tell us what you need.</h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">Send a short pitch: who you are, what you want made, taught or found, and by when. We reply to every one.</p>
              <a href={`mailto:${LINKS.email}`} className="mt-6 inline-flex items-center gap-2 font-display text-lg text-accent hover:text-white"><Icon name="mail" /> {LINKS.email}</a>
            </div>
            <div className="relative"><PitchForm /></div>
          </div>
        </section>

        {/* ------------------------------------------------ investigations */}
        <section id="investigations" data-vine className="scroll-mt-24 border-y border-white/5 bg-white/[0.015]">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="oj-kicker">Investigations</p>
                <h2 className="oj-h2">Reported from public data, with the method shown.</h2>
              </div>
              <a href={LINKS.blog} className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-accent">All investigations <Icon name="arrow-up-right" /></a>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-2">
              {INVESTIGATIONS.map((a) => (
                <a key={a.href} href={a.href} data-reveal data-tilt className="oj-card group flex flex-col">
                  {a.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.image} alt="" loading="lazy" className="mb-5 aspect-[16/8] w-full rounded-lg border border-white/5 object-cover opacity-90 transition-opacity group-hover:opacity-100" />
                  )}
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-mono uppercase tracking-wider text-accent">{a.where}</span>
                    {a.tags.map((t) => <span key={t} className="rounded-full border border-white/10 px-2 py-0.5 text-zinc-500">{t}</span>)}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-white group-hover:text-accent">{a.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">{a.text}</p>
                  <span className="mt-4 text-[13px] text-zinc-500">By Dipti Yadav</span>
                  <Roots sources={a.sources} />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------------------------ learn */}
        <section id="learn" data-vine className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="oj-kicker">Learn</p>
              <h2 className="oj-h2">New guides and articles on Substack.</h2>
              <p className="oj-lede">Field guides, how-tos and the stories behind our tools. Free to read.</p>
            </div>
            <a href={LINKS.substack} className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-black hover:bg-white"><Icon name="newspaper" /> Subscribe on Substack</a>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {posts.map((p) => (
              <a key={p.link} href={p.link} data-reveal data-tilt className="oj-card group flex flex-col">
                {p.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" loading="lazy" className="mb-5 aspect-[16/9] w-full rounded-lg border border-white/5 object-cover" />
                )}
                <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">{nice(p.date)}</span>
                <h3 className="mt-2 flex-1 font-display text-lg font-semibold leading-snug text-white group-hover:text-accent">{p.title}</h3>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent">Read on Substack <Icon name="arrow-up-right" /></span>
              </a>
            ))}
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ["gamepad-2", "Learn by playing", "OSINT Expo: ten stalls, labs and a case to solve.", LINKS.expo],
              ["database", "Open datasets", "Chinese state-linked vessels and India's political takedowns, on Hugging Face.", LINKS.hfOrg],
              ["instagram", "Follow along", "Short explainers and new tools on Instagram.", LINKS.instagram],
            ].map(([icon, title, text, href]) => (
              <a key={title} href={href} className="flex gap-4 rounded-xl border border-white/[0.07] p-5 transition-colors hover:border-accent/40">
                <Icon name={icon} className="mt-0.5 text-xl text-accent" />
                <span><span className="block font-semibold text-white">{title}</span><span className="mt-1 block text-[13px] text-zinc-400">{text}</span></span>
              </a>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------ closing */}
        <section data-vine className="relative overflow-hidden border-t border-white/5">
          <div className="px-5 pt-16 text-center">
            <p data-reveal className="oj-kicker">Our method</p>
            <h2 data-reveal className="mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">Every finding grows from its sources.</h2>
            <p data-reveal className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">Each lead branches from a record you can open: a register, an image, a track, a document. We show the roots, so anyone can follow them.</p>
          </div>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3 px-5 pb-16">
            <Link href="/#pitch" className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-black hover:bg-white"><Icon name="send" /> Pitch us a task</Link>
            <a href={LINKS.substack} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-medium text-white hover:border-accent/60"><Icon name="newspaper" /> Read our guides</a>
          </div>
        </section>

        {/* ------------------------------------------------ team teaser */}
        <section className="border-t border-white/5">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <div className="flex -space-x-3">
                {["dipti", "vivek", "madhav"].map((n) => <Image key={n} src={`/team/${n}.jpg`} alt="" width={48} height={48} className="oj-tint h-12 w-12 rounded-full border-2 border-[#060a08] object-cover" />)}
              </div>
              <p className="max-w-lg text-sm text-zinc-400">A small team of investigators, engineers and security specialists, working with journalists everywhere.</p>
            </div>
            <Link href="/team" className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-white">Meet the team <Icon name="arrow-right" /></Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
