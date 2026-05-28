import Image from "next/image";
import Link from "next/link";
import AffiliateRegisterForm from "@/app/components/affiliate/AffiliateRegisterForm";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    title: "Bewirb dich",
    body: "Erzaehl uns kurz, wer du bist, wo deine Community lebt und warum Blazed zu dir passt.",
  },
  {
    title: "Teile deinen Code",
    body: "Nach Freigabe bekommst du deinen persoenlichen Link, einen 5 Prozent Rabattcode und dein Dashboard.",
  },
  {
    title: "Verdiene Provision",
    body: "Jeder bestaetigte Verkauf bringt dir 10 Prozent Provision auf den Netto-Warenwert.",
  },
];

const BENEFITS = [
  "10 Prozent Provision auf eigene Sales",
  "5 Prozent Rabattcode fuer deine Community",
  "30 Tage Cookie-Tracking",
  "Dashboard fuer Klicks, Sales und Provisionen",
  "Marketingmaterial fuer Stories, Posts und Events",
  "Invite-first Pilot mit persoenlichem Support",
];

const FITS = [
  "Creator mit Streetwear-, Cannabis- oder Lifestyle-Fokus",
  "Micro-Influencer mit echter Community statt leerer Reichweite",
  "Eventkontakte, Clubs, Blogger und lokale Szeneknoten",
  "Menschen, die Blazed tragen wuerden, auch ohne Tracking-Link",
];

const FAQ = [
  {
    question: "Kostet die Teilnahme etwas?",
    answer: "Nein. Das Programm ist fuer ausgewaehlte Partner kostenlos.",
  },
  {
    question: "Wann bekomme ich Geld?",
    answer: "Provisionen werden im MVP manuell geprueft und ab 25 Euro gesammelt ausgezahlt.",
  },
  {
    question: "Kann ich auch ohne grosse Reichweite starten?",
    answer: "Ja. Entscheidend ist, ob deine Empfehlung glaubwuerdig ist und zur Marke passt.",
  },
];

export default async function AffiliateRegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ ref_aff?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="flex-1 bg-paper">
      <section className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-ink text-paper">
        <Image
          src="/photos/editorial.jpg"
          alt="Blazed Outfitters editorial look"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-ink/45" aria-hidden="true" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 min-h-[calc(100vh-4rem)] flex flex-col justify-center py-16">
          <div className="max-w-3xl">
            <p className="font-body text-[10px] tracking-[0.35em] uppercase text-tan mb-5">
              Blazed Partnerprogramm
            </p>
            <h1 className="font-heading italic text-[clamp(3.8rem,10vw,8.5rem)] leading-[0.86] text-paper">
              Verdiene mit echter Empfehlung.
            </h1>
            <p className="font-body text-base md:text-lg text-paper/75 max-w-xl mt-7 leading-relaxed">
              Werde Teil unseres invite-first Affiliate-Programms und empfiehl Streetwear fuer eine Community, die Haltung erkennt, wenn sie sie sieht.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-3">
              <a
                href="#bewerben"
                className="inline-flex h-12 items-center justify-center bg-paper px-8 font-body text-xs tracking-[0.25em] uppercase text-ink transition-colors hover:bg-tan"
              >
                Jetzt bewerben
              </a>
              <Link
                href="/affiliate/login"
                className="inline-flex h-12 items-center justify-center border border-paper/50 px-8 font-body text-xs tracking-[0.25em] uppercase text-paper transition-colors hover:bg-paper hover:text-ink"
              >
                Bereits Partner?
              </Link>
            </div>
            <Link
              href="/affiliate-agb"
              className="mt-5 inline-flex font-body text-[10px] tracking-[0.22em] uppercase text-paper/65 underline underline-offset-4 transition-colors hover:text-paper"
            >
              Affiliate-Geschäftsbedingungen lesen
            </Link>
          </div>

          <div className="mt-14 grid max-w-3xl grid-cols-3 border-y border-paper/25 py-5">
            {[
              ["10%", "Provision"],
              ["5%", "Community-Rabatt"],
              ["30 Tage", "Cookie-Laufzeit"],
            ].map(([value, label]) => (
              <div key={label} className="border-r border-paper/20 px-4 first:pl-0 last:border-r-0">
                <p className="font-heading text-3xl md:text-4xl text-paper">{value}</p>
                <p className="font-body text-[9px] tracking-[0.22em] uppercase text-paper/60">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-paper3 bg-paper2">
        <div className="max-w-7xl mx-auto px-6 py-16 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-4">Warum Blazed</p>
            <h2 className="font-heading text-[clamp(2.4rem,5vw,4.5rem)] leading-none text-ink">
              Kein generischer Link. Ein Kanal fuer Kultur.
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-px bg-paper3">
            {BENEFITS.map((benefit) => (
              <div key={benefit} className="bg-paper p-5">
                <span className="mb-4 block h-px w-10 bg-sage" aria-hidden="true" />
                <p className="font-body text-sm leading-relaxed text-ink">{benefit}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-10">
            <div>
              <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-3">So funktioniert es</p>
              <h2 className="font-heading text-4xl text-ink">Von Bewerbung zu Provision</h2>
            </div>
            <p className="font-body text-sm leading-relaxed text-ink3 max-w-md">
              Das MVP startet bewusst kuratiert. Weniger Chaos, mehr Vertrauen, klar nachvollziehbare Zahlen.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-px bg-paper3">
            {STEPS.map((step, index) => (
              <article key={step.title} className="bg-paper2 p-7 min-h-56">
                <p className="font-body text-[10px] tracking-[0.25em] uppercase text-sage mb-7">
                  Schritt {index + 1}
                </p>
                <h3 className="font-heading text-3xl text-ink mb-4">{step.title}</h3>
                <p className="font-body text-sm leading-relaxed text-ink3">{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink text-paper">
        <div className="max-w-7xl mx-auto px-6 py-16 grid gap-10 lg:grid-cols-[1fr_1fr] items-center">
          <div className="relative aspect-[4/5] bg-ink3 overflow-hidden">
            <Image
              src="/photos/hero.jpg"
              alt="Blazed Outfitters campaign look"
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-4">Wer passt zu uns?</p>
            <h2 className="font-heading italic text-[clamp(2.8rem,6vw,5rem)] leading-none text-paper mb-8">
              Reichweite ist gut. Glaubwuerdigkeit verkauft.
            </h2>
            <ul className="space-y-5">
              {FITS.map((item) => (
                <li key={item} className="flex gap-4">
                  <span className="mt-2 h-px w-8 shrink-0 bg-tan" aria-hidden="true" />
                  <p className="font-body text-sm leading-relaxed text-paper/75">{item}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-paper2 border-b border-paper3">
        <div className="max-w-7xl mx-auto px-6 py-16 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-4">Programmregeln</p>
            <h2 className="font-heading text-4xl text-ink">Transparent ab Tag eins.</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              ["Attribution", "Rabattcode schlaegt Cookie. Sonst zaehlt der letzte gueltige Affiliate-Klick."],
              ["Freigabe", "Provisionen starten offen und werden nach Pruefung freigegeben."],
              ["Auszahlung", "Ab 25 Euro, im MVP manuell vorbereitet und nachvollziehbar dokumentiert."],
              ["Fairness", "Keine Provision auf Eigenkaeufe, Stornos oder vollstaendige Rueckerstattungen."],
            ].map(([title, body]) => (
              <div key={title} className="border border-paper3 bg-paper p-5">
                <h3 className="font-heading text-2xl text-ink mb-2">{title}</h3>
                <p className="font-body text-sm leading-relaxed text-ink3">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="bewerben" className="bg-paper">
        <div className="max-w-7xl mx-auto px-6 py-16 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] items-start">
          <div className="lg:sticky lg:top-24">
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-4">Bewerbung</p>
            <h2 className="font-heading italic text-[clamp(2.8rem,6vw,5rem)] leading-none text-ink mb-6">
              Bereit, Blazed weiterzutragen?
            </h2>
            <p className="font-body text-sm leading-relaxed text-ink3 mb-8">
              Wir starten mit einem kleinen Kreis an Partnern. Wenn dein Stil, deine Community und unsere Haltung zusammenpassen, bekommst du Zugang zum Dashboard.
            </p>
            <Link
              href="/affiliate-agb"
              className="mb-7 inline-flex font-body text-xs tracking-[0.18em] uppercase text-sage underline underline-offset-4 hover:text-ink"
            >
              Affiliate-Geschäftsbedingungen
            </Link>
            <div className="space-y-4">
              {FAQ.map((item) => (
                <details key={item.question} className="border-t border-paper3 py-4">
                  <summary className="cursor-pointer font-body text-xs tracking-[0.16em] uppercase text-ink">
                    {item.question}
                  </summary>
                  <p className="mt-3 font-body text-sm leading-relaxed text-ink3">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
          <AffiliateRegisterForm referrerSlug={params.ref_aff} />
        </div>
      </section>
    </main>
  );
}
