"use client";

import { useState } from "react";
import type { FormEvent } from "react";

const CATEGORIES = ["Provision", "Auszahlung", "Tracking", "Werbemittel", "Kooperation", "Sonstiges"];

export default function AffiliateContactForm() {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setFeedback("");

    const res = await fetch("/api/affiliate/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ category, subject, message }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatus("error");
      setFeedback(data.error ?? "Die Nachricht konnte nicht gesendet werden.");
      return;
    }

    setStatus("success");
    setFeedback("Nachricht gesendet. Du bekommst eine Bestätigung per E-Mail.");
    setSubject("");
    setMessage("");
  }

  return (
    <form onSubmit={submit} className="bg-paper2 border border-paper3 p-5 sm:p-6 space-y-4">
      <div>
        <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-2">Kontakt</p>
        <h2 className="font-heading text-3xl text-ink">Direkt ans Affiliate Team</h2>
      </div>
      <div className="grid sm:grid-cols-[180px_1fr] gap-3">
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="h-11 bg-paper border border-paper3 px-3 font-body text-sm text-ink focus:outline-none focus:border-ink"
        >
          {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
        </select>
        <input
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="Betreff"
          className="h-11 bg-paper border border-paper3 px-3 font-body text-sm text-ink focus:outline-none focus:border-ink"
          required
        />
      </div>
      <textarea
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Worum geht es?"
        rows={7}
        className="w-full bg-paper border border-paper3 p-3 font-body text-sm text-ink focus:outline-none focus:border-ink"
        required
      />
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <button
          disabled={status === "loading"}
          className="h-11 px-5 bg-ink text-paper font-body text-[10px] tracking-[0.2em] uppercase hover:bg-sage disabled:opacity-60"
        >
          {status === "loading" ? "Sendet..." : "Nachricht senden"}
        </button>
        {feedback && (
          <p className={`font-body text-xs ${status === "error" ? "text-red-700" : "text-sage"}`}>{feedback}</p>
        )}
      </div>
    </form>
  );
}
