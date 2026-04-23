'use client';

import { useRef, useState } from "react";
import Link from "next/link";

/* ── types ───────────────────────────────────────────────────────────── */

type InteresseKey = "wholesale" | "custom" | "marke" | "collab" | "affiliate" | "sonstiges";

interface Card {
  key: InteresseKey;
  tag: string;
  emoji: string;
  headline: string;
  description: string;
  highlights: string[];
  perfectFor: string;
  powered?: { label: string; href: string };
  reference?: { label: string; href: string };
  cta: string;
  accent: string;
  note?: string;
}

const INTEREST_LABELS: Record<InteresseKey, string> = {
  wholesale:  "Wholesale — Produkte weiterverkaufen",
  custom:     "Custom Merch — eigenes Design produzieren",
  marke:      "Eigene Marke aufbauen — Full Service",
  collab:     "Feature Kollektion — Collab mit Blazed",
  affiliate:  "Affiliate — Empfehlen & Verdienen",
  sonstiges:  "Sonstiges",
};

const CARDS: Card[] = [
  {
    key: "wholesale",
    tag: "Für Shops & Clubs",
    emoji: "🏪",
    headline: "Blazed Outfitters in deinem Shop.",
    description: "Verkaufe unsere Produkte in deinem Laden. Hoodies, T-Shirts, Caps, Accessoires — alle Kollektionen, ab 10 Stück. Staffelpreise auf Anfrage.",
    highlights: ["Ab 10 Stück", "Alle Kollektionen", "Staffelpreise", "Kostenloser Versand ab 500€"],
    perfectFor: "Cannabis Social Clubs, Headshops, Grow Shops, CBD-Läden",
    cta: "Wholesale anfragen",
    accent: "#4A6B52",
  },
  {
    key: "custom",
    tag: "Für Unternehmen & Clubs",
    emoji: "🎨",
    headline: "Dein Design. Unsere Produktion.",
    description: "Wir produzieren dein Club- oder Firmen-Merch auf Premium Blanks. DTF-Druck, Sublimation, Laser — alles aus unserem Print Studio in Frankfurt.",
    highlights: ["Dein Logo auf unseren Blanks", "DTF, Sublimation, Laser", "Produktion in Frankfurt", "Musterstücke möglich"],
    perfectFor: "Cannabis Social Clubs, Unternehmen, Events, Vereine",
    powered: { label: "Brandary Print Studio", href: "https://bybrandary.de" },
    cta: "Custom Merch anfragen",
    accent: "#B8A040",
  },
  {
    key: "marke",
    tag: "Für Creator & Unternehmer",
    emoji: "🚀",
    headline: "Du hast die Vision. Wir machen den Rest.",
    description: "Du willst eine eigene Streetwear- oder Lifestyle-Marke starten? Wir übernehmen den kompletten Prozess — von Design über Produktion bis zum Launch deines Online-Shops. Full Service.",
    highlights: ["Design & Branding", "Produktion (DTF, Sublimation, Laser)", "Online-Shop Aufbau", "Launch-Begleitung"],
    perfectFor: "Creator, Influencer, Unternehmer, Startups",
    powered: { label: "Droplane", href: "https://droplane.eu" },
    cta: "Marke aufbauen",
    accent: "#6B3FA0",
  },
  {
    key: "collab",
    tag: "Für Creator & Brands",
    emoji: "🤝",
    headline: "Dein Drop auf unserem Shop.",
    description: "Designe eine limitierte Kollektion die auf dem Blazed Outfitters Shop verkauft wird. Wie Crank Work Tattoo — dein Name, dein Design, unsere Reichweite und Produktion.",
    highlights: ["Limitierte Collab-Kollektion", "Verkauf über blazedoutfitters.com", "Revenue Share", "Gemeinsames Marketing"],
    perfectFor: "Tattoo Artists, Grafiker, Influencer, andere Brands",
    reference: { label: "So wie unsere Crank Work Tattoo Kollektion", href: "/kollektionen/crank-work-tattoo" },
    cta: "Collab starten",
    accent: "#C0392B",
  },
  {
    key: "affiliate",
    tag: "Für alle",
    emoji: "💰",
    headline: "Empfiehl uns. Verdien mit.",
    description: "Dir gefällt was wir machen? Werde Affiliate-Partner und verdiene Provision auf jeden Verkauf über deinen Link. Einfach anmelden, Link teilen, Geld verdienen.",
    highlights: ["Persönlicher Referral-Link", "Provision pro Verkauf", "Kein Aufwand, kein Risiko", "Dashboard für deine Earnings"],
    perfectFor: "Content Creator, Blogger, Fans, Community Members",
    note: "Affiliate Programm startet bald — melde dich jetzt an und sei von Anfang an dabei.",
    cta: "Als Affiliate anmelden",
    accent: "#c8f030",
  },
];

const TRUST = [
  { icon: "📍", label: "Alles aus Frankfurt", sub: "Design, Produktion, Versand" },
  { icon: "🌿", label: "Cannabis-Culture seit Tag 1", sub: "Wir kennen die Szene" },
  { icon: "⚡", label: "3 Ventures, 1 Team", sub: "Blazed Outfitters × Brandary × Droplane" },
  { icon: "♻️", label: "Nachhaltig & Fair", sub: "Bio-Baumwolle, faire Produktion" },
];

const MENGEN = ["10–24 Stück", "25–49 Stück", "50–99 Stück", "100+ Stück", "Weiß noch nicht"];

/* ── main component ──────────────────────────────────────────────────── */

export default function ZusammenarbeitPage() {
  const formRef = useRef<HTMLDivElement>(null);
  const [interesse, setInteresse] = useState<InteresseKey | "">("");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const showMenge = interesse === "wholesale" || interesse === "custom";

  function scrollToForm(key: InteresseKey) {
    setInteresse(key);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError("");

    const fd = new FormData(e.currentTarget);
    const payload = {
      interesse: fd.get("interesse") as string,
      name:      fd.get("name") as string,
      company:   fd.get("company") as string || undefined,
      email:     fd.get("email") as string,
      phone:     fd.get("phone") as string || undefined,
      menge:     fd.get("menge") as string || undefined,
      message:   fd.get("message") as string || undefined,
    };

    try {
      const res = await fetch("/api/zusammenarbeit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();
      setSuccess(true);
    } catch {
      setError("Etwas ist schiefgelaufen. Bitte versuche es erneut oder schreib uns direkt.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="flex-1 bg-ink text-paper">

      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section className="min-h-[80vh] flex flex-col items-center justify-center px-6 py-24 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(200,240,48,0.06)_0%,transparent_70%)]" />
        <div className="relative z-10 max-w-4xl mx-auto">
          <p className="font-body text-[10px] tracking-[0.5em] uppercase text-paper/30 mb-8">
            Blazed Outfitters × Brandary × Droplane
          </p>
          <h1
            className="text-[clamp(2.5rem,7vw,6rem)] leading-[0.95] font-extrabold text-paper mb-8"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            Lass uns zusammen<br />was aufbauen.
          </h1>
          <p className="font-body text-base md:text-lg text-paper/60 leading-relaxed max-w-2xl mx-auto mb-12">
            Egal ob du einen Shop ausstattst, dein eigenes Merch brauchst, eine Marke launchen willst
            oder einfach mitverdienen möchtest — wir haben den richtigen Weg für dich.
          </p>
          <button
            onClick={() => formRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="inline-flex items-center gap-2 font-body text-xs tracking-[0.25em] uppercase text-paper border border-paper/30 px-8 h-12 hover:bg-paper hover:text-ink transition-colors"
          >
            Finde deinen Weg ↓
          </button>
        </div>
      </section>

      {/* ── 5 WEGE ───────────────────────────────────────────────────── */}
      <section className="px-4 md:px-6 py-16 border-t border-paper/10">
        <div className="max-w-7xl mx-auto">
          <p className="font-body text-[10px] tracking-[0.5em] uppercase text-paper/30 mb-12 text-center">
            Die 5 Wege
          </p>

          {/* 2+2+1 layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {CARDS.slice(0, 4).map((card) => (
              <PartnerCard key={card.key} card={card} onCta={() => scrollToForm(card.key)} />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
            <PartnerCard card={CARDS[4]} onCta={() => scrollToForm(CARDS[4].key)} wide />
          </div>
        </div>
      </section>

      {/* ── TRUST ────────────────────────────────────────────────────── */}
      <section className="border-t border-paper/10 py-16 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <p className="font-body text-[10px] tracking-[0.5em] uppercase text-paper/30 mb-12 text-center">
            Warum mit uns?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST.map(({ icon, label, sub }) => (
              <div key={label} className="border border-paper/10 p-6 hover:border-paper/30 transition-colors">
                <p className="text-3xl mb-4">{icon}</p>
                <p className="font-body text-sm font-bold text-paper tracking-wide mb-1">{label}</p>
                <p className="font-body text-xs text-paper/50 leading-relaxed">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FORM ─────────────────────────────────────────────────────── */}
      <section ref={formRef} className="border-t border-paper/10 py-20 px-4 md:px-6" id="anfrage">
        <div className="max-w-2xl mx-auto">
          <p className="font-body text-[10px] tracking-[0.5em] uppercase text-paper/30 mb-6 text-center">
            Jetzt anfragen
          </p>
          <h2
            className="text-[clamp(2.5rem,5vw,4rem)] font-extrabold text-paper leading-none mb-12 text-center"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            Let's talk.
          </h2>

          {success ? (
            <div className="border border-[#c8f030]/40 bg-[#c8f030]/5 p-10 text-center">
              <p className="text-4xl mb-4">✓</p>
              <p
                className="text-2xl font-bold text-paper mb-3"
                style={{ fontFamily: "var(--font-col-heading)" }}
              >
                Danke!
              </p>
              <p className="font-body text-sm text-paper/60 leading-relaxed">
                Wir melden uns innerhalb von 24h bei dir.<br />Stay Blazed.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Interesse */}
              <div>
                <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">
                  Ich interessiere mich für *
                </label>
                <div className="relative">
                  <select
                    name="interesse"
                    required
                    value={interesse}
                    onChange={(e) => setInteresse(e.target.value as InteresseKey)}
                    className="w-full h-12 px-4 bg-paper/5 border border-paper/20 focus:border-paper/60 focus:outline-none font-body text-sm text-paper appearance-none cursor-pointer"
                  >
                    <option value="" disabled>Bitte auswählen…</option>
                    {(Object.entries(INTEREST_LABELS) as [InteresseKey, string][]).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                  <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-paper/40 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
                </div>
              </div>

              {/* Name + Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">
                    Name / Kontaktperson *
                  </label>
                  <input
                    name="name"
                    type="text"
                    required
                    placeholder="Dein Name"
                    className="w-full h-12 px-4 bg-paper/5 border border-paper/20 focus:border-paper/60 focus:outline-none font-body text-sm text-paper placeholder:text-paper/30"
                  />
                </div>
                <div>
                  <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">
                    Firma / Projekt
                  </label>
                  <input
                    name="company"
                    type="text"
                    placeholder="Optional"
                    className="w-full h-12 px-4 bg-paper/5 border border-paper/20 focus:border-paper/60 focus:outline-none font-body text-sm text-paper placeholder:text-paper/30"
                  />
                </div>
              </div>

              {/* Email + Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">
                    E-Mail *
                  </label>
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="deine@email.de"
                    className="w-full h-12 px-4 bg-paper/5 border border-paper/20 focus:border-paper/60 focus:outline-none font-body text-sm text-paper placeholder:text-paper/30"
                  />
                </div>
                <div>
                  <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">
                    Telefon
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    placeholder="Optional"
                    className="w-full h-12 px-4 bg-paper/5 border border-paper/20 focus:border-paper/60 focus:outline-none font-body text-sm text-paper placeholder:text-paper/30"
                  />
                </div>
              </div>

              {/* Menge — conditional */}
              {showMenge && (
                <div>
                  <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">
                    Geschätzte Menge
                  </label>
                  <div className="relative">
                    <select
                      name="menge"
                      className="w-full h-12 px-4 bg-paper/5 border border-paper/20 focus:border-paper/60 focus:outline-none font-body text-sm text-paper appearance-none cursor-pointer"
                    >
                      <option value="">Bitte auswählen…</option>
                      {MENGEN.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-paper/40 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
                  </div>
                </div>
              )}

              {/* Message */}
              <div>
                <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">
                  Erzähl uns mehr
                </label>
                <textarea
                  name="message"
                  rows={4}
                  placeholder="Was hast du vor? Was brauchst du? Je mehr du schreibst, desto besser können wir helfen."
                  className="w-full px-4 py-3 bg-paper/5 border border-paper/20 focus:border-paper/60 focus:outline-none font-body text-sm text-paper placeholder:text-paper/30 resize-none"
                />
              </div>

              {error && (
                <p className="font-body text-xs text-red-400">{error}</p>
              )}

              <button
                type="submit"
                disabled={sending}
                className="w-full h-14 bg-paper text-ink font-body text-xs tracking-[0.3em] uppercase hover:bg-[#c8f030] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sending ? "Wird gesendet…" : "Anfrage senden"}
              </button>

              <p className="font-body text-[10px] text-paper/25 text-center leading-relaxed">
                Deine Daten werden nur zur Bearbeitung deiner Anfrage verwendet.
              </p>
            </form>
          )}
        </div>
      </section>

      {/* ── FOOTER CTA ───────────────────────────────────────────────── */}
      <section className="border-t border-paper/10 py-12 px-6 text-center">
        <p className="font-body text-xs text-paper/40 tracking-widest uppercase mb-3">
          Lieber direkt?
        </p>
        <p className="font-body text-sm text-paper/70">
          <a href="tel:017642946846" className="hover:text-paper transition-colors">017642946846</a>
          {" · "}
          <a href="mailto:info@blazedoutfitters.com" className="hover:text-paper transition-colors">info@blazedoutfitters.com</a>
        </p>
      </section>

    </main>
  );
}

/* ── partner card ────────────────────────────────────────────────────── */

function PartnerCard({ card, onCta, wide }: { card: Card; onCta: () => void; wide?: boolean }) {
  return (
    <div
      className={`border border-paper/10 hover:border-paper/25 transition-colors p-7 md:p-10 flex flex-col gap-6 ${wide ? "md:flex-row md:items-start md:gap-12" : ""}`}
      style={{ borderTopColor: card.accent, borderTopWidth: "2px" }}
    >
      {/* Header */}
      <div className={wide ? "flex-1" : ""}>
        <div className="flex items-start justify-between mb-5">
          <span className="font-body text-[9px] tracking-[0.3em] uppercase text-paper/40 border border-paper/15 px-2.5 py-1">
            {card.tag}
          </span>
          <span className="text-2xl leading-none">{card.emoji}</span>
        </div>
        <h3
          className="text-[clamp(1.4rem,2.5vw,2rem)] font-extrabold text-paper leading-tight mb-4"
          style={{ fontFamily: "var(--font-col-heading)" }}
        >
          {card.headline}
        </h3>
        <p className="font-body text-sm text-paper/60 leading-relaxed mb-5">
          {card.description}
        </p>

        {/* Highlights */}
        <div className="flex flex-wrap gap-2 mb-5">
          {card.highlights.map((h) => (
            <span
              key={h}
              className="font-body text-[10px] tracking-wide px-2.5 py-1 bg-paper/5 text-paper/70"
              style={{ borderLeft: `2px solid ${card.accent}` }}
            >
              {h}
            </span>
          ))}
        </div>

        <p className="font-body text-[10px] text-paper/35 tracking-wide mb-2">
          <span className="text-paper/25 uppercase tracking-widest text-[9px]">Perfekt für</span>
          {" · "}
          {card.perfectFor}
        </p>

        {card.powered && (
          <p className="font-body text-[10px] text-paper/30 mb-1">
            Powered by{" "}
            <a href={card.powered.href} target="_blank" rel="noopener noreferrer" className="text-paper/50 hover:text-paper underline underline-offset-2 transition-colors">
              {card.powered.label}
            </a>
          </p>
        )}
        {card.reference && (
          <p className="font-body text-[10px] text-paper/30 mb-1">
            <Link href={card.reference.href} className="text-paper/50 hover:text-paper underline underline-offset-2 transition-colors">
              {card.reference.label}
            </Link>
          </p>
        )}
        {card.note && (
          <p className="font-body text-[10px] text-paper/40 italic mt-2">{card.note}</p>
        )}
      </div>

      {/* CTA */}
      <div className={wide ? "md:self-center md:shrink-0" : "mt-auto pt-2"}>
        <button
          onClick={onCta}
          className="w-full md:w-auto inline-flex items-center justify-center h-12 px-8 font-body text-xs tracking-[0.25em] uppercase transition-colors text-ink"
          style={{ backgroundColor: card.accent }}
        >
          {card.cta}
        </button>
      </div>
    </div>
  );
}
