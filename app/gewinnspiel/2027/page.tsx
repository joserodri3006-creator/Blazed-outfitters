import type { Metadata } from "next";
import Gewinnspiel2027Form from "@/app/components/Gewinnspiel2027Form";

export const metadata: Metadata = {
  title: "WIN YOUR BLAZED OUTFIT 2027 | Blazed Outfitters",
  description: "Gewinne ein komplettes Blazed Outfit oder einen 25 € Gutschein. Kostenlos und unabhängig von einem Einkauf.",
  robots: { index: false, follow: false },
};

export default function Gewinnspiel2027Page() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#0b0b0b] text-[#f4f1e9]">
      <section className="relative overflow-hidden border-b border-white/10 px-5 pb-14 pt-7 sm:px-8 sm:pb-20 sm:pt-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(200,240,48,0.22),transparent_38%),radial-gradient(circle_at_bottom_left,rgba(134,44,55,0.34),transparent_42%)]" />
        <div className="absolute -right-32 top-28 h-80 w-80 rounded-full border border-[#c8f030]/20" aria-hidden="true" />
        <div className="relative mx-auto grid min-w-0 max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#c8f030]">Blazed Outfitters · Gewinnspiel 2027</p>
            <h1 className="mt-5 max-w-4xl break-words text-[clamp(3rem,12vw,8.5rem)] font-black uppercase leading-[.82] tracking-[-.06em] [overflow-wrap:anywhere]">WIN YOUR <span className="text-[#c8f030]">BLAZED</span> OUTFIT 2027</h1>
            <p className="mt-6 max-w-xl text-xl font-semibold leading-8 text-white/85 sm:text-2xl">New Year. New Fit. <span className="text-[#c8f030]">Stay Blazed.</span></p>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/65">Starte das neue Jahr in deinem eigenen Blazed Fit. Die Teilnahme ist kostenlos und unabhängig von einem Einkauf.</p>
            <div className="mt-8 flex flex-wrap gap-3 text-xs font-bold uppercase tracking-[.12em]"><span className="rounded-full bg-[#c8f030] px-4 py-3 text-[#0b0b0b]">1. Preis · Full Blazed Outfit</span><span className="rounded-full border border-white/25 px-4 py-3 text-white/80">2. Preis · 25 € Gutschein</span></div>
            <p className="mt-6 text-xs uppercase tracking-[.18em] text-white/45">05.12.2026 – 31.12.2026 · Auslosung am 01.01.2027</p>
          </div>
          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="absolute -inset-8 rounded-[3rem] bg-[#c8f030]/15 blur-3xl" />
            <div className="relative grid grid-cols-2 gap-3 sm:gap-4">
              <PrizeImage src="/photos/hero.jpg" alt="Blazed Jogginghose und Outfit" label="01 · Full Fit" className="col-span-2 aspect-[1.7]" />
              <PrizeImage src="/photos/redefined-1.jpg" alt="Blazed Hoodie" label="Hoodie oder Pullover" />
              <PrizeImage src="/photos/lb3.jpg" alt="Blazed Beanie" label="Beanie oder Cap" />
            </div>
            <div className="absolute -bottom-5 -left-3 rotate-[-4deg] rounded-lg bg-[#923844] px-4 py-3 text-xs font-black uppercase tracking-[.16em] text-white shadow-xl sm:-left-7">New year. New fit.</div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-[#121212] px-5 py-12 sm:px-8 sm:py-16"><div className="mx-auto max-w-6xl"><div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="text-xs font-bold uppercase tracking-[.25em] text-[#c8f030]">Die Gewinne</p><h2 className="mt-3 text-4xl font-black uppercase leading-none tracking-tight sm:text-6xl">Was du gewinnen kannst.</h2></div><p className="max-w-md text-sm leading-6 text-white/55">Ein Outfit, das du selbst zusammenstellst. Oder ein Gutschein, wenn du lieber selbst auswählst.</p></div><div className="mt-9 grid gap-4 md:grid-cols-2"><PrizeCard number="01" title="Full Blazed Outfit" text="1 Jogginghose · 1 Hoodie oder Pullover · 1 Paar Socken · 1 Beanie oder Cap" accent="lime" /><PrizeCard number="02" title="25 € Gutschein" text="Ein Blazed Outfitters Gutschein für deinen nächsten Fit." accent="berry" /></div></div></section>

      <section className="px-5 py-12 sm:px-8 sm:py-16"><div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-start"><div><p className="text-xs font-bold uppercase tracking-[.25em] text-[#c8f030]">Countdown</p><h2 className="mt-3 text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">Bis zum Teilnahmeschluss.</h2><p className="mt-5 max-w-sm text-sm leading-6 text-white/55">Du kannst bis zum 31.12.2026 um 23:59 Uhr teilnehmen. Die Auslosung findet am 01.01.2027 statt.</p></div><Gewinnspiel2027Form /></div></section>

      <section className="border-t border-white/10 bg-[#f4f1e9] px-5 py-12 text-[#171512] sm:px-8 sm:py-16"><div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2"><div><p className="text-xs font-bold uppercase tracking-[.25em] text-[#923844]">Teilnahme</p><h2 className="mt-3 text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">Fair und unkompliziert.</h2><ul className="mt-7 space-y-4 text-sm leading-6 text-black/65"><li><strong className="text-black">Kostenlos:</strong> Die Teilnahme ist unabhängig von einem Einkauf.</li><li><strong className="text-black">Instagram ist freiwillig:</strong> Du musst Blazed Outfitters nicht folgen.</li><li><strong className="text-black">Newsletter optional:</strong> Die Einwilligung ist nicht Voraussetzung für die Teilnahme.</li><li><strong className="text-black">Eine Teilnahme pro E-Mail-Adresse:</strong> Mehrfachteilnahmen werden technisch verhindert.</li></ul></div><div className="rounded-2xl border border-black/10 bg-white p-6"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#923844]">Rechtliches</p><h3 className="mt-3 text-2xl font-black uppercase">Vor Veröffentlichung abstimmen</h3><p className="mt-4 text-sm leading-6 text-black/65">Teilnahmebedingungen und Datenschutzhinweise werden vor der Veröffentlichung final abgestimmt und hier eindeutig verlinkt. Die Preview bleibt bis zur Freigabe geschlossen.</p><div className="mt-5 flex flex-wrap gap-3 text-xs font-bold"><a href="/datenschutz" className="rounded-lg border border-black/15 px-3 py-2 hover:border-black/40">Datenschutz öffnen</a><span className="rounded-lg bg-[#fff4d8] px-3 py-2 text-[#8a5a00]">Teilnahmebedingungen: Freigabe offen</span></div></div></div></section>
    </main>
  );
}

function PrizeImage({ src, alt, label, className = "aspect-square" }: { src: string; alt: string; label: string; className?: string }) { return <div className={`group relative overflow-hidden rounded-2xl border border-white/15 bg-[#f4f1e9] ${className}`}><img src={src} alt={alt} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-3 pt-10 text-xs font-bold uppercase tracking-[.14em] text-white">{label}</div></div> }
function PrizeCard({ number, title, text, accent }: { number: string; title: string; text: string; accent: "lime" | "berry" }) { return <article className={`rounded-2xl border p-6 sm:p-8 ${accent === "lime" ? "border-[#c8f030]/45 bg-[#c8f030]/10" : "border-[#923844]/70 bg-[#923844]/20"}`}><div className="flex items-start justify-between gap-5"><span className={`text-sm font-black ${accent === "lime" ? "text-[#c8f030]" : "text-[#e7a5ae]"}`}>{number}</span><span className="text-xs font-bold uppercase tracking-[.2em] text-white/45">Gewinn</span></div><h3 className="mt-9 text-3xl font-black uppercase leading-none sm:text-4xl">{title}</h3><p className="mt-4 max-w-xl text-sm leading-6 text-white/65">{text}</p></article> }
