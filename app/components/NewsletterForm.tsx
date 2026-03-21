"use client";

import { useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    // TODO: wire to mailing list API
    setStatus("success");
    setEmail("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 w-full max-w-md mx-auto">
      {status === "success" ? (
        <p className="font-body text-sm text-sage tracking-wide w-full text-center py-3">
          Willkommen im Inner Circle. ✓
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
