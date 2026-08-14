"use client";

import { useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !consent) return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent }),
      });
      if (res.ok) {
        setStatus("success");
        setEmail("");
        setConsent(false);
      } else {
        const data = await res.json().catch(() => null);
        setMessage(data?.error ?? "Fehler. Bitte versuche es später.");
        setStatus("error");
      }
    } catch {
      setMessage("Fehler. Bitte versuche es später.");
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col gap-3 mx-auto">
      {status === "success" ? (
        <p className="font-body text-sm text-sage tracking-wide w-full text-center py-3">
          Danke! Du erhältst bald News von uns.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="deine@email.de"
              className="min-w-0 flex-1 h-12 px-5 bg-transparent border border-tan text-paper font-body text-sm placeholder:text-ink3 focus:outline-none focus:border-paper transition-colors"
            />
            <button
              type="submit"
              disabled={status === "loading" || !consent}
              className="h-12 px-8 bg-paper text-ink font-body text-xs tracking-widest uppercase hover:bg-paper3 transition-colors whitespace-nowrap disabled:opacity-60"
            >
              {status === "loading" ? "..." : "Anmelden"}
            </button>
          </div>
          <label className="flex items-start gap-3 text-left font-body text-[11px] leading-relaxed text-ink3">
            <input
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-sage"
            />
            <span>
              Ich möchte den Blazed Outfitters Newsletter erhalten und akzeptiere die{" "}
              <a href="/datenschutz" className="text-paper underline underline-offset-2 hover:text-tan">
                Datenschutzerklärung
              </a>
              . Abmeldung ist jederzeit möglich.
            </span>
          </label>
          {status === "error" && (
            <p className="font-body text-[10px] text-red-400 w-full text-center">
              {message}
            </p>
          )}
        </>
      )}
    </form>
  );
}
