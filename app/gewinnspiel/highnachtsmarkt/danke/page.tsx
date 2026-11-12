import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { absolute: "Danke für deine Teilnahme | Blazed Outfitters" },
  description: "Deine Teilnahme am Highnachtsmarkt Gewinnspiel wurde gespeichert.",
  robots: { index: false, follow: false },
};

export default function HighnachtsmarktThanksPage() {
  return (
    <main className="flex min-h-screen items-center justify-center overflow-hidden bg-[#0b0b0b] px-5 py-12 text-[#f5f0e8]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(80,110,42,0.3),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(134,44,55,0.24),transparent_38%)]" />
      <section className="relative w-full max-w-2xl rounded-3xl border border-white/10 bg-[#151515]/95 p-7 text-center shadow-2xl sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#c8f030]">Blazed Outfitters · Highnachtsmarkt</p>
        <h1 className="mt-5 text-4xl font-black uppercase leading-[0.92] tracking-[-0.03em] sm:text-6xl">Danke für deine Teilnahme.</h1>
        <p className="mx-auto mt-6 max-w-lg text-base leading-7 text-white/70 sm:text-lg">Deine Teilnahme am Gewinnspiel wurde gespeichert. Zu gewinnen gibt es ein Ticket für den 5. oder 6. Dezember und das Blazed T-Shirt aus der Christmas Edition.</p>
        <div className="mx-auto mt-8 max-w-md rounded-2xl border border-[#c8f030]/30 bg-[#c8f030]/10 px-5 py-4 text-sm leading-6 text-white/80">
          Teilnahmeschluss ist der 28. November. Die Auslosung findet am 29. November statt. Falls du gewinnst, melden wir uns per E-Mail.
        </div>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/shop" className="rounded-xl bg-[#c8f030] px-5 py-3 text-sm font-bold uppercase tracking-[0.12em] text-[#0b0b0b] transition hover:bg-white">Zum Shop</Link>
          <Link href="/" className="rounded-xl border border-white/20 px-5 py-3 text-sm font-bold uppercase tracking-[0.12em] text-white/80 transition hover:border-white/50 hover:text-white">Zur Startseite</Link>
        </div>
      </section>
    </main>
  );
}
