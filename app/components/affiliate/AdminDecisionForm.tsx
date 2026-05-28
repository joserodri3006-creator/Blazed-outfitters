'use client';

import { useState } from "react";

export default function AdminDecisionForm({
  id,
  token,
  initialDecision,
}: {
  id: string;
  token: string;
  initialDecision: "active" | "rejected";
}) {
  const [decision, setDecision] = useState<"active" | "rejected">(initialDecision);
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("loading");
    setMessage("");
    const res = await fetch("/api/admin/affiliates/decision", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, token, decision, note }),
    });
    const data = await res.json();
    if (!res.ok) {
      setState("error");
      setMessage(data.error ?? "Entscheidung konnte nicht gespeichert werden.");
      return;
    }
    setState("done");
    setMessage(decision === "active" ? "Bewerbung wurde freigegeben und der Bewerber informiert." : "Bewerbung wurde abgelehnt und der Bewerber informiert.");
  }

  return (
    <form onSubmit={submit} className="bg-paper2 border border-paper3 p-6 space-y-5">
      <div>
        <p className="font-body text-[10px] tracking-[0.25em] uppercase text-ink3 mb-3">Entscheidung</p>
        <div className="grid sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setDecision("active")}
            className={[
              "h-11 border font-body text-[10px] tracking-[0.2em] uppercase",
              decision === "active" ? "bg-sage text-paper border-sage" : "border-paper3 text-ink3 hover:border-ink",
            ].join(" ")}
          >
            Annehmen
          </button>
          <button
            type="button"
            onClick={() => setDecision("rejected")}
            className={[
              "h-11 border font-body text-[10px] tracking-[0.2em] uppercase",
              decision === "rejected" ? "bg-ink text-paper border-ink" : "border-paper3 text-ink3 hover:border-ink",
            ].join(" ")}
          >
            Ablehnen
          </button>
        </div>
      </div>

      <label className="block">
        <span className="font-body text-[10px] tracking-[0.2em] uppercase text-ink3">Optionale Notiz</span>
        <textarea
          rows={5}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="mt-2 w-full bg-paper border border-paper3 p-4 font-body text-sm text-ink focus:outline-none focus:border-ink"
          placeholder="Diese Notiz wird im Profil gespeichert und bei Freigabe/Ablehnung in der Mail mitgesendet."
        />
      </label>

      {message && (
        <p className={["font-body text-sm", state === "error" ? "text-ink" : "text-sage"].join(" ")}>
          {message}
        </p>
      )}

      <button
        disabled={state === "loading" || state === "done"}
        className="h-12 w-full bg-ink text-paper font-body text-xs tracking-[0.25em] uppercase hover:bg-sage disabled:opacity-50"
      >
        {state === "loading" ? "Speichern..." : "Entscheidung senden"}
      </button>
    </form>
  );
}
