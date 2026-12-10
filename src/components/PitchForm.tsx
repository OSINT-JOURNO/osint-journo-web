"use client";
// The pitch form sends through EmailJS, as the old contact form did. Email works too, and is offered beside it.
import { useState } from "react";
import emailjs from "@emailjs/browser";
import { LINKS } from "@/lib/site";

const EMAILJS = { service: "service_4ctkh16", template: "template_j71bxdp", key: "y-4t4i_TMnIS3pLlv" };
const KINDS = ["A custom dashboard or tool", "A custom guide or course", "Training for a newsroom", "Graphics or an animation", "A command-line tool or automation", "An OSINT investigation or story", "Something else"];

export default function PitchForm() {
  const [form, setForm] = useState({ name: "", email: "", kind: KINDS[0], message: "" });
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const field = "w-full rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-accent";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      await emailjs.send(EMAILJS.service, EMAILJS.template, { from_name: form.name, from_email: form.email, service_type: form.kind, message: form.message }, EMAILJS.key);
      setState("sent");
      setForm({ name: "", email: "", kind: KINDS[0], message: "" });
    } catch {
      setState("error");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" aria-describedby="pitch-note">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs text-zinc-400">Your name
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`${field} mt-1.5`} autoComplete="name" />
        </label>
        <label className="block text-xs text-zinc-400">Email
          <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={`${field} mt-1.5`} autoComplete="email" />
        </label>
      </div>
      <label className="block text-xs text-zinc-400">What do you need?
        <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })} className={`${field} mt-1.5 cursor-pointer`}>
          {KINDS.map((k) => <option key={k}>{k}</option>)}
        </select>
      </label>
      <label className="block text-xs text-zinc-400">Your pitch
        <textarea required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${field} mt-1.5 resize-y`} placeholder="Who you are, what you want made or found, and by when." />
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={state === "sending"} className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-white disabled:opacity-60">
          {state === "sending" ? "Sending…" : "Send the pitch"}
        </button>
        <p id="pitch-note" className="text-xs text-zinc-500" role="status">
          {state === "sent" ? "Thank you. We'll reply by email." : state === "error" ? <>That didn&apos;t send. Email us at <a className="text-accent underline" href={`mailto:${LINKS.email}`}>{LINKS.email}</a> instead.</> : <>Or write to <a className="text-accent hover:text-white" href={`mailto:${LINKS.email}`}>{LINKS.email}</a></>}
        </p>
      </div>
    </form>
  );
}
