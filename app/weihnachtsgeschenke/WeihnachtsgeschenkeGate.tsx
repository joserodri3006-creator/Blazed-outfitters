"use client";

import { FormEvent, useState } from "react";

export default function WeihnachtsgeschenkeGate() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/weihnachtsgeschenke/access", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        setError("Das Passwort ist nicht korrekt.");
        return;
      }
      window.location.reload();
    } catch {
      setError("Der Zugang konnte gerade nicht geprüft werden.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#173a2b] px-6 py-24 text-[#f5efe5]">
      <section className="w-full max-w-md border border-white/15 bg-[#fffaf1] p-8 text-[#171512] shadow-2xl sm:p-10">
        <p className="font-body text-[10px] font-bold uppercase tracking-[0.3em] text-[#923844]">Blazed Christmas Edit</p>
        <h1 className="mt-4 font-heading text-5xl leading-[.92]">Geschenke mit Haltung.</h1>
        <p className="mt-5 font-body text-sm leading-7 text-[#71695f]">Die Seite ist vorbereitet und aktuell noch geschützt. Bitte gib das Preview-Passwort ein.</p>
        <form onSubmit={submit} className="mt-7 space-y-3">
          <label htmlFor="gift-guide-password" className="font-body text-[10px] font-bold uppercase tracking-[0.2em] text-[#71695f]">Passwort</label>
          <input id="gift-guide-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 w-full border border-[#d9d0c4] bg-white px-4 font-body text-sm outline-none focus:border-[#173a2b]" placeholder="Passwort eingeben" />
          {error && <p role="alert" className="font-body text-xs text-[#923844]">{error}</p>}
          <button type="submit" disabled={loading || !password} className="h-12 w-full bg-[#173a2b] px-5 font-body text-xs font-bold uppercase tracking-[0.2em] text-[#f5efe5] transition hover:bg-[#244b39] disabled:cursor-not-allowed disabled:opacity-50">{loading ? "Prüfe Zugang …" : "Seite öffnen"}</button>
        </form>
      </section>
    </main>
  );
}
