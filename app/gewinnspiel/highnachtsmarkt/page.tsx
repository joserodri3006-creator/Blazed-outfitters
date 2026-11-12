import type { Metadata } from "next";
import ContestForm from "@/app/components/HighnachtsmarktContestForm";

export const metadata: Metadata = {
  title: "Highnachtsmarkt Gewinnspiel | Blazed Outfitters",
  description: "Gewinne ein Ticket für den Highnachtsmarkt am 5. und 6. Dezember plus ein Blazed T-Shirt.",
  robots: { index: false, follow: false },
};

export default function HighnachtsmarktGiveawayPage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#0b0b0b] text-[#f5f0e8]">
      <section className="relative overflow-hidden border-b border-white/10 px-5 pb-12 pt-6 sm:px-8 sm:pb-20 sm:pt-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(80,110,42,0.34),transparent_42%),radial-gradient(circle_at_bottom_left,rgba(134,44,55,0.28),transparent_38%)]" />
        <div className="relative mx-auto grid min-w-0 max-w-6xl items-center gap-8 sm:gap-12 lg:grid-cols-[1fr_0.9fr]">
          <div className="min-w-0">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-[#c8f030]">Blazed Outfitters · Weihnachtsgewinnspiel</p>
            <h1 className="max-w-full break-words text-[clamp(2.65rem,13vw,5rem)] font-black uppercase leading-[0.88] tracking-[-0.04em] [overflow-wrap:anywhere] sm:max-w-2xl sm:text-7xl">
              Dein Highnachtsmarkt Ticket.
            </h1>
            <p className="mt-6 max-w-full break-words text-base leading-7 text-white/70 sm:max-w-xl sm:text-xl">
              Gewinne ein Ticket für den Highnachtsmarkt. Du entscheidest, ob du am 5. oder 6. Dezember hingehst. Dazu gibt es das Blazed T-Shirt aus der Christmas Edition.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
              <span className="flex w-full items-center justify-center rounded-full bg-[#c8f030] px-4 py-3 text-center text-[#0b0b0b] sm:w-auto">1 Ticket · ein Tag deiner Wahl</span>
              <span className="flex w-full items-center justify-center rounded-full border border-white/20 px-4 py-3 text-center text-white/80 sm:w-auto">+ Blazed T-Shirt</span>
            </div>
          </div>
          <div className="relative mx-auto min-w-0 w-full max-w-[280px] sm:max-w-md">
            <div className="absolute -inset-4 rotate-2 rounded-[2rem] bg-[#c8f030]/20 blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#f5f0e8] p-4 shadow-2xl">
              <img src="/images/campaigns/highnachtsmarkt-giveaway-shirt.jpg" alt="Blazed T-Shirt für das Highnachtsmarkt-Gewinnspiel" className="w-full rounded-2xl object-contain" />
              <p className="px-2 pb-2 pt-4 text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#5b514a]">Christmas Edition 2026</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-white/10 bg-[#121212]" aria-label="Highnachtsmarkt Flyer">
        <img src="/images/campaigns/highnachtsmarkt-flyer.jpg" alt="Highnachtsmarkt Frankfurt 2026 am 5. und 6. Dezember" className="block h-auto w-full object-contain opacity-65" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0b0b0b]/35 via-transparent to-[#0b0b0b]/45" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0b0b]/75 to-transparent px-5 pb-4 pt-12 sm:px-8 sm:pb-5">
          <p className="mx-auto max-w-6xl text-xs font-semibold uppercase tracking-[0.22em] text-white/75">Highnachtsmarkt Frankfurt · 5. &amp; 6. Dezember</p>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#151515] px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#c8f030]">Über Blazed Outfitters</p>
          <h2 className="mt-4 text-3xl font-black uppercase tracking-tight sm:text-4xl">Streetwear für Cannabis Culture und Lifestyle.</h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/65">Blazed Outfitters ist ein Streetwear Label aus Frankfurt. Wir machen eigene Motive, kleine Editionen und Kleidung für Leute, die ihren Stil nicht erklären müssen.</p>
          <a href="/shop" className="mt-7 inline-flex rounded-xl bg-[#c8f030] px-5 py-3 text-sm font-bold uppercase tracking-[0.12em] text-[#0b0b0b] transition hover:bg-white">Zum Shop</a>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#c8f030]">So funktioniert’s</p>
            <h2 className="mt-4 text-3xl font-bold uppercase tracking-tight sm:text-4xl">Eintragen. Mitfiebern. Feiern.</h2>
            <ol className="mt-8 space-y-5 text-white/70">
              <li className="flex gap-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c8f030] font-bold text-[#0b0b0b]">1</span><span>E-Mail-Adresse eintragen und Teilnahmebedingungen bestätigen.</span></li>
              <li className="flex gap-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c8f030] font-bold text-[#0b0b0b]">2</span><span>Teilnahme per E-Mail bestätigen.</span></li>
              <li className="flex gap-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c8f030] font-bold text-[#0b0b0b]">3</span><span>Am 29. November wird der Gewinner ausgelost.</span></li>
            </ol>
            <p className="mt-8 text-sm leading-6 text-white/45">Teilnahmeschluss ist der 28. November. Das Ticket gilt an einem Tag deiner Wahl, am 5. oder 6. Dezember. Der Newsletter ist optional und wird separat abgefragt.</p>
          </div>
          <ContestForm />
        </div>
      </section>
    </main>
  );
}
