"use client";

import { useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 w-full max-w-md mx-auto">
      {status === "success" ? (
        <p className="font-body text-sm text-sage tracking-wide w-full text-center py-3">
          Danke! Du erhältst bald News von uns. ✓
        </p>
      ) : (
        <>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="deine@email.de"
            className="flex-1 h-12 px-5 bg-transparent border border-tan text-paper font-body text-sm placeholder:text-ink3 focus:outline-none focus:border-paper transition-colors"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="h-12 px-8 bg-paper text-ink font-body text-xs tracking-widest uppercase hover:bg-paper3 transition-colors whitespace-nowrap disabled:opacity-60"
          >
            {status === "loading" ? "…" : "Anmelden"}
          </button>
          {status === "error" && (
            <p className="font-body text-[10px] text-red-400 mt-1 w-full text-center sm:absolute sm:mt-0 sm:top-full sm:pt-2">
              Fehler. Bitte versuche es später.
            </p>
          )}
        </>
      )}
    </form>
  );
}
