"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { trackEvent } from "@/lib/analytics";

type Status = "idle" | "loading" | "error";
const START_AT = Date.UTC(2026, 11, 4, 23, 0, 0);
const END_AT = Date.UTC(2026, 11, 31, 22, 59, 59);

function countdown() {
  const diff = Math.max(0, (Date.now() < START_AT ? START_AT : END_AT) - Date.now());
  const total = Math.floor(diff / 1000);
  return { days: Math.floor(total / 86400), hours: Math.floor((total % 86400) / 3600), minutes: Math.floor((total % 3600) / 60), seconds: total % 60, closed: Date.now() > END_AT, notStarted: Date.now() < START_AT };
}

export default function Gewinnspiel2027Form() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [source, setSource] = useState("Website");
  const [email, setEmail] = useState("");
  const [terms, setTerms] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [remaining, setRemaining] = useState(countdown);
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("utm_source") || new URLSearchParams(window.location.search).get("source") || "website";
    const normalized = raw.toLowerCase();
    setSource(normalized.includes("highnacht") || normalized.includes("event") ? "Highnachtsmarkt" : normalized.includes("instagram") || normalized === "ig" ? "Instagram" : "Website");
  }, []);
  useEffect(() => { const timer = window.setInterval(() => setRemaining(countdown()), 1000); return () => window.clearInterval(timer); }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!terms || remaining.closed || remaining.notStarted || status === "loading") return;
    setStatus("loading"); setMessage("");
    try {
      const response = await fetch("/api/giveaway/2027", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ firstName, email, termsAccepted: terms, newsletterOptIn: newsletter, source }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Die Teilnahme konnte nicht gespeichert werden.");
      trackEvent("blazed_giveaway_2027_entry", { newsletter_opt_in: newsletter, source });
      router.push("/gewinnspiel/2027/danke");
    } catch (error) { setStatus("error"); setMessage(error instanceof Error ? error.message : "Bitte versuche es erneut."); }
  }

  return <form onSubmit={submit} className="rounded-2xl bg-[#f4f1e9] p-5 text-[#171512] shadow-2xl sm:p-7">
    <div className="rounded-xl bg-[#171512] px-4 py-4 text-center text-[#f4f1e9]"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#c8f030]">{remaining.notStarted ? "Startet am 05.12.2026" : remaining.closed ? "Teilnahme geschlossen" : "Teilnahmeschluss"}</p><div className="mt-2 grid grid-cols-4 gap-2"><CountdownCell value={remaining.days} label="Tage" /><CountdownCell value={remaining.hours} label="Std." /><CountdownCell value={remaining.minutes} label="Min." /><CountdownCell value={remaining.seconds} label="Sek." /></div></div>
    <p className="mt-6 text-[10px] font-bold uppercase tracking-[.2em] text-[#923844]">Jetzt mitmachen</p><h2 className="mt-2 text-3xl font-black uppercase leading-[.9] tracking-tight">Dein Jahr. Dein Fit.</h2>
    <div className="mt-6 space-y-4"><label className="block text-sm font-semibold">Vorname<input required value={firstName} onChange={(event) => setFirstName(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-black/15 bg-white px-4 outline-none focus:border-[#58732d]" autoComplete="given-name" placeholder="Dein Vorname" /></label><label className="block text-sm font-semibold">E-Mail-Adresse<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-black/15 bg-white px-4 outline-none focus:border-[#58732d]" placeholder="deine@email.de" autoComplete="email" /></label><label className="flex items-start gap-3 text-xs leading-5"><input required type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} className="mt-1 h-4 w-4 accent-[#58732d]" /><span>Ich akzeptiere die <a href="/gewinnspiel/2027/teilnahmebedingungen" target="_blank" rel="noreferrer" className="font-bold underline">Teilnahmebedingungen</a> und habe die <a href="/datenschutz" target="_blank" rel="noreferrer" className="font-bold underline">Datenschutzhinweise</a> gelesen.</span></label><label className="flex items-start gap-3 text-xs leading-5 text-black/65"><input type="checkbox" checked={newsletter} onChange={(event) => setNewsletter(event.target.checked)} className="mt-1 h-4 w-4 accent-[#58732d]" /><span>Ja, ich möchte freiwillig über neue Produkte, Aktionen und Events von Blazed Outfitters informiert werden. Diese Einwilligung ist keine Voraussetzung und jederzeit widerrufbar.</span></label></div>
    {message && <p role="alert" className="mt-4 rounded-lg bg-red-100 px-4 py-3 text-sm text-red-800">{message}</p>}
    <button type="submit" disabled={status === "loading" || remaining.closed || remaining.notStarted} className="mt-6 h-13 w-full rounded-lg bg-[#0b0b0b] px-5 py-3 text-sm font-black uppercase tracking-[.16em] text-[#c8f030] transition hover:bg-[#263013] disabled:cursor-not-allowed disabled:opacity-50">{remaining.notStarted ? "Ab 05.12.2026 geöffnet" : remaining.closed ? "Teilnahme geschlossen" : status === "loading" ? "Wird gespeichert …" : "Jetzt mitmachen"}</button>
    <p className="mt-4 text-center text-[11px] leading-5 text-black/50">Kostenlose Teilnahme · kein Einkauf erforderlich · Quelle: {source}</p>
  </form>;
}
function CountdownCell({ value, label }: { value: number; label: string }) { return <div><div className="text-xl font-black tabular-nums sm:text-2xl">{String(value).padStart(2, "0")}</div><div className="text-[9px] uppercase tracking-wider text-white/50">{label}</div></div>; }
