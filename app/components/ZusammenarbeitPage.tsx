'use client';

import { useRef, useState, useEffect } from "react";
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
  wholesale: "Wholesale — Produkte weiterverkaufen",
  custom:    "Custom Merch — eigenes Design produzieren",
  marke:     "Eigene Marke aufbauen — Full Service",
  collab:    "Feature Kollektion — Collab mit Blazed",
  affiliate: "Affiliate — Empfehlen & Verdienen",
  sonstiges: "Sonstiges",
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
    accent: "#4A6B52",
  },
  {
    key: "collab",
    tag: "Für Creator & Brands",
    emoji: "🤝",
    headline: "Dein Drop auf unserem Shop.",
    description: "Designe eine limitierte Kollektion die auf dem Blazed Outfitters Shop verkauft wird. Wie Crank Work Tattoo — dein Name, dein Design, unsere Reichweite und Produktion.",
    highlights: ["Limitierte Collab-Kollektion", "Verkauf über blazedoutfitters.com", "Revenue Share", "Gemeinsames Marketing"],
    perfectFor: "Tattoo Artists, Grafiker, Influencer, andere Brands",
    reference: { label: "So wie unsere Crank Work Tattoo Kollektion →", href: "/kollektionen/crank-work-tattoo" },
    cta: "Collab starten",
    accent: "#B8A040",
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
    accent: "#4A6B52",
  },
];

const TRUST = [
  { icon: "📍", label: "Alles aus Frankfurt", sub: "Design, Produktion, Versand" },
  { icon: "🌿", label: "Cannabis-Culture seit Tag 1", sub: "Wir kennen die Szene" },
  { icon: "⚡", label: "3 Ventures, 1 Team", sub: "Blazed Outfitters × Brandary × Droplane" },
  { icon: "♻️", label: "Nachhaltig & Fair", sub: "Bio-Baumwolle, faire Produktion" },
];

const MENGEN = ["10–24 Stück", "25–49 Stück", "50–99 Stück", "100+ Stück", "Weiß noch nicht"];

/* ── scroll reveal hook ──────────────────────────────────────────────── */

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

/* ── main component ──────────────────────────────────────────────────── */

export default function ZusammenarbeitPage() {
  const formRef = useRef<HTMLDivElement>(null);
  const [interesse, setInteresse] = useState<InteresseKey | "">("");
  const [messageValue, setMessageValue] = useState("");
  const [companyValue, setCompanyValue] = useState("");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const interesseParam = params.get("interesse") as InteresseKey | null;
    if (interesseParam && interesseParam in INTEREST_LABELS) {
      setInteresse(interesseParam);
    }
    const katalogParam = params.get("katalog");
    if (katalogParam) {
      const slugs = katalogParam.split(",").filter(Boolean);
      setMessageValue(
        `Anfrage zu folgenden Produkten:\n${slugs.map((s) => `• ${s}`).join("\n")}\n\n`
      );
    }
    const companyParam = params.get("company");
    if (companyParam) setCompanyValue(companyParam);
    if (window.location.hash === "#anfrage") {
      setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    }
  }, []);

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
    <main className="flex-1">
      <style>{`
        @keyframes revealUp {
          from { opacity: 0; transform: translateY(32px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes revealLeft {
          from { opacity: 0; transform: translateX(-24px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .reveal-up   { animation: revealUp   0.6s cubic-bezier(.22,1,.36,1) both; }
        .reveal-left { animation: revealLeft 0.5s cubic-bezier(.22,1,.36,1) both; }
      `}</style>

      {/* ── HERO — dark ──────────────────────────────────────────────── */}
      <section className="bg-ink min-h-[85vh] flex flex-col items-center justify-center px-6 py-24 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(200,240,48,0.08)_0%,transparent_65%)]" />
        {/* decorative lines */}
        <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-paper/10 to-transparent" />
        <div className="absolute right-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-paper/10 to-transparent" />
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
          <p className="font-body text-base md:text-lg text-paper/55 leading-relaxed max-w-2xl mx-auto mb-14">
            Egal ob du einen Shop ausstattst, dein eigenes Merch brauchst, eine Marke launchen willst
            oder einfach mitverdienen möchtest — wir haben den richtigen Weg für dich.
          </p>
          <button
            onClick={() => document.getElementById("wege")?.scrollIntoView({ behavior: "smooth" })}
            className="inline-flex items-center gap-3 font-body text-xs tracking-[0.25em] uppercase text-paper border border-paper/25 px-8 h-12 hover:bg-paper hover:text-ink transition-all duration-300 group"
          >
            Finde deinen Weg
            <span className="group-hover:translate-y-1 transition-transform duration-300 inline-block">↓</span>
          </button>
        </div>
      </section>

      {/* ── 5 WEGE — light ───────────────────────────────────────────── */}
      <section id="wege" className="bg-paper py-24 px-4 md:px-6">
        <div className="max-w-5xl mx-auto">

          {/* Section header */}
          <div className="mb-16 md:mb-20">
            <p className="font-body text-[10px] tracking-[0.5em] uppercase text-ink3 mb-4">
              Die 5 Wege
            </p>
            <h2
              className="text-[clamp(2rem,4vw,3.5rem)] font-extrabold text-ink leading-none"
              style={{ fontFamily: "var(--font-col-heading)" }}
            >
              Wähle deinen Einstiegspunkt.
            </h2>
          </div>

          {/* Cards */}
          <div className="space-y-8 md:space-y-10">
            {CARDS.map((card, i) => (
              <PartnerCard key={card.key} card={card} index={i} onCta={() => scrollToForm(card.key)} />
            ))}
          </div>
        </div>
      </section>

      {/* ── TRUST — paper2 ───────────────────────────────────────────── */}
      <section className="bg-paper2 border-t border-paper3 py-20 px-4 md:px-6">
        <div className="max-w-5xl mx-auto">
          <p className="font-body text-[10px] tracking-[0.5em] uppercase text-ink3 mb-12 text-center">
            Warum mit uns?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRUST.map(({ icon, label, sub }) => (
              <div key={label} className="bg-paper p-6 border border-paper3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                <p className="text-3xl mb-5">{icon}</p>
                <p className="font-body text-sm font-bold text-ink mb-1.5">{label}</p>
                <p className="font-body text-xs text-ink3 leading-relaxed">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FORM — dark ──────────────────────────────────────────────── */}
      <section ref={formRef} className="bg-ink py-24 px-4 md:px-6" id="anfrage">
        <div className="max-w-2xl mx-auto">
          <p className="font-body text-[10px] tracking-[0.5em] uppercase text-paper/30 mb-5 text-center">
            Jetzt anfragen
          </p>
          <h2
            className="text-[clamp(2.5rem,5vw,4rem)] font-extrabold text-paper leading-none mb-14 text-center"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            Let's talk.
          </h2>

          {success ? (
            <div className="border border-[#c8f030]/40 bg-[#c8f030]/5 p-12 text-center">
              <p className="text-5xl mb-5">✓</p>
              <p className="text-2xl font-bold text-paper mb-3" style={{ fontFamily: "var(--font-col-heading)" }}>
                Danke!
              </p>
              <p className="font-body text-sm text-paper/55 leading-relaxed">
                Wir melden uns innerhalb von 24h bei dir.<br />Stay Blazed.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">
                  Ich interessiere mich für *
                </label>
                <div className="relative">
                  <select name="interesse" required value={interesse}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">Name / Kontaktperson *</label>
                  <input name="name" type="text" required placeholder="Dein Name"
                    className="w-full h-12 px-4 bg-paper/5 border border-paper/20 focus:border-paper/60 focus:outline-none font-body text-sm text-paper placeholder:text-paper/30" />
                </div>
                <div>
                  <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">Firma / Projekt</label>
                  <input name="company" type="text" placeholder="Optional"
                    value={companyValue}
                    onChange={(e) => setCompanyValue(e.target.value)}
                    className="w-full h-12 px-4 bg-paper/5 border border-paper/20 focus:border-paper/60 focus:outline-none font-body text-sm text-paper placeholder:text-paper/30" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">E-Mail *</label>
                  <input name="email" type="email" required placeholder="deine@email.de"
                    className="w-full h-12 px-4 bg-paper/5 border border-paper/20 focus:border-paper/60 focus:outline-none font-body text-sm text-paper placeholder:text-paper/30" />
                </div>
                <div>
                  <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">Telefon</label>
                  <input name="phone" type="tel" placeholder="Optional"
                    className="w-full h-12 px-4 bg-paper/5 border border-paper/20 focus:border-paper/60 focus:outline-none font-body text-sm text-paper placeholder:text-paper/30" />
                </div>
              </div>

              {showMenge && (
                <div>
                  <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">Geschätzte Menge</label>
                  <div className="relative">
                    <select name="menge"
                      className="w-full h-12 px-4 bg-paper/5 border border-paper/20 focus:border-paper/60 focus:outline-none font-body text-sm text-paper appearance-none cursor-pointer">
                      <option value="">Bitte auswählen…</option>
                      {MENGEN.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-paper/40 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
                  </div>
                </div>
              )}

              <div>
                <label className="block font-body text-[10px] tracking-[0.25em] uppercase text-paper/50 mb-2">Erzähl uns mehr</label>
                <textarea name="message" rows={4}
                  placeholder="Was hast du vor? Was brauchst du? Je mehr du schreibst, desto besser können wir helfen."
                  value={messageValue}
                  onChange={(e) => setMessageValue(e.target.value)}
                  className="w-full px-4 py-3 bg-paper/5 border border-paper/20 focus:border-paper/60 focus:outline-none font-body text-sm text-paper placeholder:text-paper/30 resize-none" />
              </div>

              {error && <p className="font-body text-xs text-red-400">{error}</p>}

              <button type="submit" disabled={sending}
                className="w-full h-14 bg-paper text-ink font-body text-xs tracking-[0.3em] uppercase hover:bg-[#c8f030] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed">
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
      <section className="bg-ink border-t border-paper/10 py-12 px-6 text-center">
        <p className="font-body text-xs text-paper/35 tracking-widest uppercase mb-3">Lieber direkt?</p>
        <p className="font-body text-sm text-paper/65">
          <a href="tel:017642946846" className="hover:text-paper transition-colors">017642946846</a>
          {" · "}
          <a href="mailto:info@blazedoutfitters.com" className="hover:text-paper transition-colors">info@blazedoutfitters.com</a>
        </p>
      </section>
    </main>
  );
}

/* ── partner card ────────────────────────────────────────────────────── */

function PartnerCard({ card, index, onCta }: { card: Card; index: number; onCta: () => void }) {
  const { ref, visible } = useReveal();
  const num = String(index + 1).padStart(2, "0");
  const isAffiliate = card.key === "affiliate";

  return (
    <div
      ref={ref}
      className={`relative bg-paper border border-paper3 overflow-hidden transition-all duration-700 ${visible ? "reveal-up opacity-100" : "opacity-0 translate-y-8"}`}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-[3px]" style={{ backgroundColor: card.accent }} />

      {/* Decorative background number */}
      <div
        className="absolute right-6 top-1/2 -translate-y-1/2 font-body font-bold leading-none select-none pointer-events-none hidden md:block"
        style={{
          fontSize: "clamp(6rem,12vw,10rem)",
          color: card.accent,
          opacity: 0.06,
        }}
      >
        {num}
      </div>

      <div className="relative z-10 p-8 md:p-10 lg:p-12">
        <div className="flex flex-col lg:flex-row lg:items-start lg:gap-16">

          {/* Left: number + tag */}
          <div className="flex lg:flex-col items-center lg:items-start gap-4 lg:gap-3 mb-6 lg:mb-0 lg:w-28 lg:shrink-0 lg:pt-1">
            <span
              className="font-body text-[11px] tracking-[0.4em] font-bold leading-none"
              style={{ color: card.accent }}
            >
              {num}
            </span>
            <span className="text-3xl leading-none">{card.emoji}</span>
          </div>

          {/* Center: content */}
          <div className="flex-1 min-w-0">
            <span
              className="inline-block font-body text-[9px] tracking-[0.35em] uppercase px-3 py-1.5 mb-5 rounded-sm"
              style={{ color: card.accent, backgroundColor: card.accent + "15", border: `1px solid ${card.accent}30` }}
            >
              {card.tag}
            </span>

            <h3
              className="text-[clamp(1.5rem,2.8vw,2.2rem)] font-extrabold text-ink leading-tight mb-4"
              style={{ fontFamily: "var(--font-col-heading)" }}
            >
              {card.headline}
            </h3>

            <p className="font-body text-sm text-ink3 leading-relaxed mb-7 max-w-2xl">
              {card.description}
            </p>

            {/* Highlights grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6">
              {card.highlights.map((h) => (
                <div
                  key={h}
                  className="flex items-center gap-3 bg-paper2 border border-paper3 px-4 py-3"
                >
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: card.accent }} />
                  <span className="font-body text-xs text-ink3">{h}</span>
                </div>
              ))}
            </div>

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[10px] font-body text-ink3/50">
              <span>
                <span className="uppercase tracking-widest text-[9px] text-ink3/35">Perfekt für</span>
                {" · "}
                {card.perfectFor}
              </span>
              {card.powered && (
                <span>
                  Powered by{" "}
                  <a href={card.powered.href} target="_blank" rel="noopener noreferrer"
                    className="text-ink3/70 hover:text-ink underline underline-offset-2 transition-colors">
                    {card.powered.label}
                  </a>
                </span>
              )}
              {card.reference && (
                <Link href={card.reference.href}
                  className="text-ink3/70 hover:text-ink underline underline-offset-2 transition-colors">
                  {card.reference.label}
                </Link>
              )}
            </div>

            {card.note && (
              <div className="mt-5 flex items-start gap-3 bg-paper2 border border-paper3 px-4 py-3">
                <span className="text-base leading-none mt-0.5">⏳</span>
                <p className="font-body text-xs text-ink3/70 italic leading-relaxed">{card.note}</p>
              </div>
            )}
          </div>

          {/* Right: CTA */}
          <div className="mt-8 lg:mt-0 lg:self-center lg:shrink-0">
            <button
              onClick={onCta}
              className="group relative w-full lg:w-auto inline-flex items-center justify-center gap-2.5 h-12 px-8 font-body text-[10px] tracking-[0.3em] uppercase overflow-hidden transition-all duration-300"
              style={{ backgroundColor: card.accent, color: isAffiliate ? "#0a0a0f" : "#f5f0e8" }}
            >
              <span className="relative z-10">{card.cta}</span>
              <span className="relative z-10 group-hover:translate-x-1 transition-transform duration-300">→</span>
              <span
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ backgroundColor: card.accent + "cc" }}
              />
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
