import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Danke für deine Teilnahme | Blazed Outfitters", robots: { index: false, follow: false } };

export default function Gewinnspiel2027Danke() {
  return <main className="flex min-h-screen items-center justify-center bg-[#0b0b0b] px-5 py-12 text-[#f4f1e9]"><section className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#151515] p-7 text-center shadow-2xl sm:p-12"><p className="text-xs font-bold uppercase tracking-[.28em] text-[#c8f030]">Blazed Outfitters · G27</p><h1 className="mt-5 text-4xl font-black uppercase leading-[.9] sm:text-6xl">Du bist dabei.</h1><p className="mx-auto mt-6 max-w-lg text-base leading-7 text-white/70">Deine Teilnahme wurde gespeichert. Die Auslosung findet am 01.01.2027 statt. Falls du gewinnst, melden wir uns per E-Mail.</p><div className="mx-auto mt-8 max-w-md rounded-xl border border-[#c8f030]/30 bg-[#c8f030]/10 px-5 py-4 text-sm leading-6 text-white/80">New Year. New Fit. Stay Blazed.</div><div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/shop" className="rounded-lg bg-[#c8f030] px-5 py-3 text-sm font-bold uppercase tracking-[.12em] text-[#0b0b0b]">Zum Shop</Link><Link href="/" className="rounded-lg border border-white/20 px-5 py-3 text-sm font-bold uppercase tracking-[.12em] text-white/80">Zur Startseite</Link></div></section></main>;
}
