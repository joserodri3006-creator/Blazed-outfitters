"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";

type Status = "idle" | "loading" | "success" | "error";

export default function HighnachtsmarktContestForm() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [terms, setTerms] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!terms) {
      setMessage("Bitte bestätige zuerst die Teilnahmebedingungen.");
      return;
    }
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/giveaway/highnachtsmarkt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, email, termsAccepted: terms, newsletterOptIn: newsletter, website }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Die Teilnahme konnte nicht gespeichert werden.");
      trackEvent("highnachtsmarkt_giveaway_entry", { newsletter_opt_in: newsletter });
      router.push("/gewinnspiel/highnachtsmarkt/danke");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Bitte versuche es erneut.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-3xl border border-[#c8f030]/40 bg-[#c8f030]/10 p-7 sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c8f030]">Teilnahme vorgemerkt</p>
        <h2 className="mt-3 text-3xl font-bold uppercase tracking-tight">Fast geschafft.</h2>
        <p className="mt-4 leading-7 text-white/70">Deine Teilnahme wurde gespeichert. Die Auslosung findet am 29. November statt. Wenn du den Newsletter ausgewählt hast, erhältst du künftig Blazed-Updates und Aktionen.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-3xl bg-[#f5f0e8] p-6 text-[#0b0b0b] shadow-2xl sm:p-9">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#58732d]">Jetzt teilnehmen</p>
      <h2 className="mt-3 text-3xl font-black uppercase leading-none tracking-tight">Hol dir dein Ticket + T-Shirt</h2>
      <div className="mt-7 space-y-4">
        <label className="block text-sm font-semibold">Vorname (optional)<input value={firstName} onChange={(event) => setFirstName(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-black/15 bg-white px-4 outline-none focus:border-[#58732d]" autoComplete="given-name" /></label>
        <label className="block text-sm font-semibold">E-Mail-Adresse<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-black/15 bg-white px-4 outline-none focus:border-[#58732d]" placeholder="deine@email.de" autoComplete="email" /></label>
        <label className="flex items-start gap-3 text-sm leading-5"><input required type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} className="mt-1 h-4 w-4 accent-[#58732d]" /><span>Ich akzeptiere die Teilnahmebedingungen und die Verarbeitung meiner Daten zur Durchführung des Gewinnspiels.</span></label>
        <label className="flex items-start gap-3 text-sm leading-5 text-black/70"><input type="checkbox" checked={newsletter} onChange={(event) => setNewsletter(event.target.checked)} className="mt-1 h-4 w-4 accent-[#58732d]" /><span>Ja, ich möchte von Blazed Outfitters über neue Produkte, Aktionen und Events informiert werden. Die Einwilligung ist freiwillig und jederzeit widerrufbar.</span></label>
        <input tabIndex={-1} aria-hidden="true" value={website} onChange={(event) => setWebsite(event.target.value)} className="absolute -left-[9999px] h-px w-px opacity-0" autoComplete="off" />
      </div>
      {message && <p className="mt-4 rounded-xl bg-red-100 px-4 py-3 text-sm text-red-800">{message}</p>}
      <button type="submit" disabled={status === "loading"} className="mt-7 h-13 w-full rounded-xl bg-[#0b0b0b] px-5 py-3 font-bold uppercase tracking-[0.12em] text-[#c8f030] transition hover:bg-[#263013] disabled:cursor-wait disabled:opacity-60">{status === "loading" ? "Wird gespeichert …" : "Jetzt teilnehmen"}</button>
      <p className="mt-4 text-center text-xs leading-5 text-black/50">Teilnahmeschluss: 28. November · Auslosung: 29. November</p>
    </form>
  );
}
