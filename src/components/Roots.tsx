// Roots under an investigation: faint lines from the card down to the kinds of source it rests on. Drawn on the server;
// the glow on hover is CSS.
export default function Roots({ sources }: { sources: string[] }) {
  const n = sources.length;
  return (
    <div className="oj-roots mt-5" aria-label={`Sources: ${sources.join(", ")}`}>
      <svg viewBox="0 0 100 18" preserveAspectRatio="none" className="h-5 w-full" aria-hidden="true">
        {sources.map((_, i) => { const x = n === 1 ? 50 : 8 + (84 * i) / (n - 1); return <path key={i} d={`M50 0 C50 9 ${x} 7 ${x} 18`} fill="none" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />; })}
      </svg>
      <ul className="flex justify-between gap-2">
        {sources.map((s) => <li key={s} className="flex-1 text-center"><span className="inline-block rounded-full border border-white/10 px-2 py-0.5 text-[10.5px] text-zinc-400">{s}</span></li>)}
      </ul>
    </div>
  );
}
