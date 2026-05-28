'use client';

import { useState } from "react";
import Link from "next/link";

const initial = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  displayName: "",
  mainChannel: "Instagram",
  socialUrl: "",
  websiteUrl: "",
  targetAudience: "",
  country: "Deutschland",
  payoutEmail: "",
  iban: "",
  notes: "",
  acceptTerms: false,
  acceptPrivacy: false,
};

export default function AffiliateRegisterForm({ referrerSlug }: { referrerSlug?: string }) {
  const [form, setForm] = useState(initial);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("loading");
    const res = await fetch("/api/affiliate/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...form, referrerSlug }),
    });
    const data = await res.json();
    if (res.ok) {
      setState("done");
      setMessage("Bewerbung ist eingegangen. Wir pruefen dein Profil und melden uns.");
      return;
    }
    setState("error");
    setMessage(data.error ?? "Registrierung fehlgeschlagen.");
  }

  function update(key: keyof typeof initial, value: string | boolean) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  if (state === "done") {
    return (
      <div className="bg-paper2 border border-paper3 p-8">
        <p className="font-body text-[10px] tracking-[0.25em] uppercase text-sage mb-3">Bewerbung erhalten</p>
        <h2 className="font-heading text-3xl text-ink mb-3">Willkommen im Kreis.</h2>
        <p className="font-body text-sm text-ink3 leading-relaxed">{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid md:grid-cols-2 gap-4">
      {[
        ["firstName", "Vorname"],
        ["lastName", "Nachname"],
        ["email", "E-Mail"],
        ["password", "Passwort"],
        ["displayName", "Affiliate-Name"],
        ["mainChannel", "Hauptkanal"],
        ["socialUrl", "Instagram / TikTok"],
        ["websiteUrl", "Website"],
        ["targetAudience", "Zielgruppe / Community"],
        ["country", "Land"],
        ["payoutEmail", "PayPal-E-Mail"],
        ["iban", "IBAN"],
      ].map(([key, label]) => (
        <label key={key} className="block">
          <span className="font-body text-[10px] tracking-[0.2em] uppercase text-ink3">{label}</span>
          <input
            required={["firstName","lastName","email","password","displayName","mainChannel","targetAudience","country"].includes(key)}
            type={key === "password" ? "password" : key === "email" ? "email" : "text"}
            value={String(form[key as keyof typeof initial])}
            onChange={(e) => update(key as keyof typeof initial, e.target.value)}
            className="mt-2 h-12 w-full bg-paper2 border border-paper3 px-4 font-body text-sm text-ink focus:outline-none focus:border-ink"
          />
        </label>
      ))}
      <label className="md:col-span-2 block">
        <span className="font-body text-[10px] tracking-[0.2em] uppercase text-ink3">Warum moechtest du Affiliate werden?</span>
        <textarea
          value={form.notes}
          onChange={(e) => update("notes", e.target.value)}
          rows={4}
          className="mt-2 w-full bg-paper2 border border-paper3 p-4 font-body text-sm text-ink focus:outline-none focus:border-ink"
        />
      </label>
      <label className="md:col-span-2 flex gap-3 items-start font-body text-xs text-ink3">
        <input type="checkbox" checked={form.acceptTerms} onChange={(e) => update("acceptTerms", e.target.checked)} className="mt-1" />
        <span>
          Ich akzeptiere die{" "}
          <Link href="/affiliate-agb" className="underline underline-offset-2 hover:text-ink">
            Affiliate-Geschäftsbedingungen
          </Link>
          .
        </span>
      </label>
      <label className="md:col-span-2 flex gap-3 items-start font-body text-xs text-ink3">
        <input type="checkbox" checked={form.acceptPrivacy} onChange={(e) => update("acceptPrivacy", e.target.checked)} className="mt-1" />
        <span>
          Ich akzeptiere die{" "}
          <Link href="/datenschutz" className="underline underline-offset-2 hover:text-ink">
            Datenschutzbestimmungen
          </Link>
          .
        </span>
      </label>
      {message && <p className="md:col-span-2 font-body text-sm text-sage">{message}</p>}
      <button
        disabled={state === "loading"}
        className="md:col-span-2 h-13 bg-ink text-paper font-body text-xs tracking-[0.25em] uppercase hover:bg-sage transition-colors disabled:opacity-50"
      >
        {state === "loading" ? "Wird gesendet..." : "Bewerbung absenden"}
      </button>
    </form>
  );
}
