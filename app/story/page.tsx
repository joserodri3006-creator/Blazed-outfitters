import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import NewsletterForm from "@/app/components/NewsletterForm";
import shopConfig from "@/shop.config";

export const metadata: Metadata = {
  title: { absolute: "Unsere Story – Blazed Outfitters | Cannabis Culture aus Frankfurt" },
  description: "Gegründet 2024 in Frankfurt. Cannabis-Kultur tragbar machen – ohne Klischees, mit Haltung. Stay Blazed. Stay Low.",
  alternates: { canonical: "https://blazedoutfitters.com/story" },
};

export default function Story() {
  return (
    <main className="flex-1">

      {/* ── 01 HERO ──────────────────────────────────────────────────────── */}
      <section className="bg-ink text-paper py-32 px-6 text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 30% 70%, #4A6B52 0%, transparent 55%), radial-gradient(circle at 75% 25%, #B8A898 0%, transparent 50%)",
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-3xl mx-auto">
          <p className="font-body text-[10px] tracking-[0.4em] uppercase text-tan mb-6">
            Frankfurt am Main · 2024
          </p>
          <h1 className="font-heading italic text-[clamp(2.5rem,6vw,5rem)] leading-tight text-paper mb-6">
            Die Geschichte von<br />Blazed Outfitters
          </h1>
          <p className="font-body text-sm text-tan tracking-widest uppercase mb-8">
            Cannabis Culture · Streetwear · Lifestyle
          </p>
          <p className="font-heading italic text-[clamp(1.25rem,2.5vw,2rem)] text-paper/60">
            Stay Blazed. Stay Low.
          </p>
        </div>
      </section>

      {/* ── 02 DER MOMENT ────────────────────────────────────────────────── */}
      <section className="bg-paper py-24 px-6">
        <div className="max-w-[720px] mx-auto">
          <p className="font-body text-[10px] tracking-[0.35em] uppercase text-tan mb-10">
            02 — Brand Origin
          </p>
          <blockquote className="font-heading italic text-[clamp(1.75rem,3.5vw,2.75rem)] text-ink leading-snug mb-10">
            "Es gibt einen Moment, den jeder kennt, der Cannabis konsumiert."
          </blockquote>
          <div className="w-12 h-px bg-tan mb-10" />
          <p className="font-body text-base text-ink3 leading-relaxed mb-6">
            Den Moment, in dem du bei jemandem zu Gast bist und auf dem Balkon stehst. Der Abend ist
            ruhig. Die Musik läuft drinnen. Du zündest dir einen Joint an und lehnst dich zurück.
            Kein Drama. Kein Statement. Einfach ein Moment für dich.
          </p>
          <p className="font-body text-base text-ink3 leading-relaxed">
            Und dann fiel es uns auf: Für diesen Moment – für dieses Gefühl – gab es keine Marke.
            Keine Kleidung, die zu uns passt.
          </p>
        </div>
      </section>

      {/* ── 03 DIE GRÜNDER ───────────────────────────────────────────────── */}
      <section className="relative bg-ink text-paper overflow-hidden">
        <Image
          src="/photos/hero.jpg"
          alt="Blazed Outfitters Frankfurt"
          fill
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-16 items-center">
          {/* Left: year */}
          <div>
            <p className="font-heading text-[clamp(6rem,18vw,14rem)] leading-none text-paper/10 select-none" aria-hidden="true">
              2024
            </p>
            <p className="font-body text-[10px] tracking-[0.35em] uppercase text-tan mt-4">
              03 — Die Gründer
            </p>
          </div>
          {/* Right: text */}
          <div>
            <p className="font-body text-base text-paper/80 leading-relaxed mb-6">
              In Frankfurt am Main sehen zwei Gründer genau diese Lücke. Jose Rodriguez und Diego Cardozo
              kennen beide Welten: die urbane Streetwear-Kultur und die Cannabis-Community.
            </p>
            <p className="font-body text-base text-paper/80 leading-relaxed">
              Blazed Outfitters entsteht nicht als Label, das Cannabis verherrlicht. Es entsteht als
              Marke, die einen Lebensstil sichtbar macht – ruhig, bewusst, ohne sich zu verstecken
              und ohne zu schreien.
            </p>
          </div>
        </div>
      </section>

      {/* ── 04 MISSION & VISION ──────────────────────────────────────────── */}
      <section className="bg-paper2 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <p className="font-body text-[10px] tracking-[0.35em] uppercase text-tan mb-14 text-center">
            04 — Mission & Vision
          </p>
          <div className="grid md:grid-cols-2 gap-1">
            <div className="bg-paper px-10 py-12">
              <p className="font-body text-[9px] tracking-[0.35em] uppercase text-sage mb-4">Mission</p>
              <h2 className="font-heading italic text-[clamp(2rem,3vw,2.75rem)] text-ink leading-tight mb-6">
                Cannabis-Kultur<br />tragbar machen.
              </h2>
              <p className="font-body text-sm text-ink3 leading-relaxed">
                Wir machen Cannabis-Kultur tragbar – ohne Klischees, mit Haltung und in einer
                Qualität, die man spürt.
              </p>
            </div>
            <div className="bg-ink px-10 py-12">
              <p className="font-body text-[9px] tracking-[0.35em] uppercase text-sage mb-4">Vision</p>
              <h2 className="font-heading italic text-[clamp(2rem,3vw,2.75rem)] text-paper leading-tight mb-6">
                Europas führende<br />Cannabis-Marke.
              </h2>
              <p className="font-body text-sm text-paper/70 leading-relaxed">
                Die führende Cannabis-Lifestyle-Marke Europas – geboren in Deutschland, gewachsen mit
                einer Community, die Kultur über Konsum stellt.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 05 MARKENWERTE ───────────────────────────────────────────────── */}
      <section className="bg-paper py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <p className="font-body text-[10px] tracking-[0.35em] uppercase text-tan mb-14 text-center">
            05 — Markenwerte
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-paper3">
            {[
              {
                num: "01",
                title: "Conscious Lifestyle",
                body: "Bewusstes Handeln, bewusstes Konsumieren, bewusster Ausdruck.",
              },
              {
                num: "02",
                title: "Style over Stereotypes",
                body: "Cannabis-Kultur modern interpretiert – nicht klischeehaft.",
              },
              {
                num: "03",
                title: "Quality over Hype",
                body: "Langlebigkeit schlägt Schnelllebigkeit. Bio-Baumwolle. Fairer Handel.",
              },
              {
                num: "04",
                title: "Community over Ego",
                body: "Unsere Marke wächst mit und durch ihre Community.",
              },
            ].map((v) => (
              <div key={v.num} className="bg-paper px-8 py-10">
                <p className="font-heading text-[clamp(3rem,5vw,4rem)] text-paper3 leading-none mb-4 select-none" aria-hidden="true">
                  {v.num}
                </p>
                <h3 className="font-body text-[10px] tracking-[0.25em] uppercase text-ink mb-3">
                  {v.title}
                </h3>
                <p className="font-body text-sm text-ink3 leading-relaxed">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 06 BRAND NARRATIVE ───────────────────────────────────────────── */}
      <section className="bg-ink text-paper py-24 px-6">
        <div className="max-w-[720px] mx-auto">
          <p className="font-body text-[10px] tracking-[0.35em] uppercase text-tan mb-14">
            06 — Die Brand Story
          </p>

          {[
            "Also haben wir Blazed Outfitters gegründet. In Frankfurt. Im selben Jahr, in dem Deutschland Cannabis teillegalisierte.",
            "Nicht weil Legalisierung ein Geschäftsmodell ist. Sondern weil sie bedeutet, dass eine ganze Kultur sich endlich zeigen kann.",
            "Unsere Kleidung ist dieses Vokabular.",
            "Wir machen Mode für Menschen, die Cannabis entspannt sehen. Die keinen Hoodie mit riesigem Hanfblatt brauchen, um zu zeigen, wer sie sind.",
            "Das ist Blazed Outfitters. Nicht laut. Nicht leise. Einfach echt.",
          ].map((para, i) => (
            <p key={i} className="font-body text-base text-paper/75 leading-relaxed mb-6 last:mb-0">
              {para}
            </p>
          ))}

          <div className="mt-20 pt-14 border-t border-paper/10 text-center">
            <p className="font-body text-[10px] tracking-[0.4em] uppercase text-tan mb-5">
              Cannabis Culture · Streetwear · Lifestyle
            </p>
            <p className="font-heading italic text-[clamp(2rem,5vw,4rem)] text-paper leading-tight">
              Stay Blazed.<br />Stay Low.
            </p>
          </div>
        </div>
      </section>

      {/* ── 07 SOCIAL MEDIA ──────────────────────────────────────────────── */}
      <section className="bg-paper py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <p className="font-body text-[10px] tracking-[0.35em] uppercase text-tan mb-4">
            07 — Social Media
          </p>
          <h2 className="font-heading italic text-[clamp(2rem,4vw,3rem)] text-ink mb-4">
            Folg uns.
          </h2>
          <p className="font-body text-sm text-ink3 mb-12">
            Drops, Behind-the-Scenes und Community — direkt in deinem Feed.
          </p>

          <div className="grid sm:grid-cols-2 gap-4">
            {/* Instagram */}
            <a
              href={shopConfig.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-5 bg-paper2 hover:bg-ink transition-colors duration-300 px-8 py-7 text-left"
            >
              <span className="shrink-0 w-12 h-12 flex items-center justify-center border border-paper3 group-hover:border-paper/20 transition-colors rounded-sm text-ink group-hover:text-paper">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
                </svg>
              </span>
              <div>
                <p className="font-body text-[9px] tracking-[0.3em] uppercase text-ink3 group-hover:text-paper/50 transition-colors mb-1">Instagram</p>
                <p className="font-heading text-lg text-ink group-hover:text-paper transition-colors leading-none">@blazedoutfitters</p>
              </div>
              <span className="ml-auto text-ink3 group-hover:text-paper/50 transition-colors text-lg leading-none">→</span>
            </a>

            {/* TikTok */}
            <a
              href={shopConfig.social.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-5 bg-paper2 hover:bg-ink transition-colors duration-300 px-8 py-7 text-left"
            >
              <span className="shrink-0 w-12 h-12 flex items-center justify-center border border-paper3 group-hover:border-paper/20 transition-colors rounded-sm text-ink group-hover:text-paper">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.77a4.85 4.85 0 0 1-1.01-.08z" />
                </svg>
              </span>
              <div>
                <p className="font-body text-[9px] tracking-[0.3em] uppercase text-ink3 group-hover:text-paper/50 transition-colors mb-1">TikTok</p>
                <p className="font-heading text-lg text-ink group-hover:text-paper transition-colors leading-none">@blazedoutfitters</p>
              </div>
              <span className="ml-auto text-ink3 group-hover:text-paper/50 transition-colors text-lg leading-none">→</span>
            </a>
          </div>
        </div>
      </section>

      {/* ── 08 NEWSLETTER ────────────────────────────────────────────────── */}
      <section className="bg-ink py-20 px-6">
        <div className="max-w-xl mx-auto text-center">
          <p
            className="text-[9px] tracking-[0.5em] uppercase text-paper/30 mb-6"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Inner Circle
          </p>
          <h2
            className="text-[clamp(2rem,5vw,3.5rem)] font-extrabold text-paper mb-4 leading-tight"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            Bleib in the Loop.
          </h2>
          <p className="font-body text-sm text-paper/50 mb-4">
            Neue Drops, Collabs und Insider-Infos — direkt in dein Postfach.
          </p>
          <span className="inline-block bg-[#c8f030] text-ink font-body text-[9px] tracking-widest uppercase px-3 py-1 mb-8">
            15 % auf deine erste Bestellung
          </span>
          <NewsletterForm />
          <p className="font-body text-[10px] text-paper/25 mt-5 tracking-wide">
            Jederzeit abmeldbar · DSGVO-konform
          </p>
        </div>
      </section>

      {/* ── 09 CTA ───────────────────────────────────────────────────────── */}
      <section className="bg-paper2 py-20 px-6 text-center border-t border-paper3">
        <p className="font-body text-[10px] tracking-[0.35em] uppercase text-tan mb-5">
          Blazed Outfitters · Frankfurt am Main
        </p>
        <h2 className="font-heading italic text-[clamp(2rem,4vw,3rem)] text-ink mb-8">
          Trage die Kultur.
        </h2>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center h-14 px-12 bg-ink text-paper font-body text-xs tracking-[0.25em] uppercase hover:bg-sage transition-colors"
        >
          Shop the Collection →
        </Link>
      </section>

    </main>
  );
}
