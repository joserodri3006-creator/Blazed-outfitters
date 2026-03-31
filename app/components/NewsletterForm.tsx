"use client";

import { useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus("idle");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        console.error("Newsletter error:", data);
        setStatus("error");
        return;
      }

      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 w-full max-w-md mx-auto">
      {status === "success" ? (
        <p className="font-body text-sm text-sage tracking-wide w-full text-center py-3">
          Willkommen im Inner Circle. ✓
        </p>
      ) : status === "error" ? (
        <p className="font-body text-sm text-red-400 tracking-wide w-full text-center py-3">
          Etwas ist schiefgelaufen. Bitte versuche es erneut.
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
            className="h-12 px-8 bg-paper text-ink font-body text-xs tracking-widest uppercase hover:bg-paper3 transition-colors whitespace-nowrap"
          >
            Anmelden
          </button>
        </>
      )}
    </form>
  );
}
