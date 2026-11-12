import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';

export const metadata: Metadata = {
  title: { absolute: 'Blazed Outfitters — Links' },
  description:
    'Shop, Kollektionen, Social Media & mehr — alle Links von Blazed Outfitters. Cannabis-Streetwear aus Frankfurt.',
  alternates: { canonical: 'https://blazedoutfitters.com/bio' },
  openGraph: {
    type: 'website',
    title: 'Blazed Outfitters — Links',
    description: 'Alle Links von Blazed Outfitters — Shop, Kollektionen, Social Media & mehr.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Blazed Outfitters' }],
  },
};

const SAGE   = '#4A6B52';
const LIME   = '#c8f030';
const MJ_BG  = '#243020'; // dark forest green — not black

const MAIN_LINKS = [
  { label: 'Online Shop',      sub: 'Hoodies, T-Shirts, Accessoires',    href: '/shop',            icon: '🛍️' },
  { label: 'Kollektionen',     sub: 'Timeless · REDEFINED · Ritual',     href: '/kollektionen',    icon: '✦'  },
  { label: 'Lookbook',         sub: 'SS26 Editorial',                    href: '/lookbook',         icon: '📸' },
  { label: 'Magazin',          sub: 'Stories, Culture & Drops',          href: '/magazin',          icon: '📖' },
  { label: 'Zusammenarbeit',   sub: 'B2B · Print · Wholesale',           href: '/zusammenarbeit',   icon: '🤝' },
] as const;

const SOCIAL_LINKS = [
  { label: 'Instagram', handle: '@blazedoutfitters', href: 'https://instagram.com/blazedoutfitters' },
  { label: 'TikTok',    handle: '@blazedoutfitters', href: 'https://tiktok.com/@blazedoutfitters'   },
  { label: 'Pinterest', handle: 'blazedoutfitters',  href: 'https://pinterest.com/blazedoutfitters' },
] as const;

export default function BioPage() {
  return (
    <main className="bg-paper min-h-screen">
      <div className="max-w-md mx-auto px-5 pt-12 pb-20">

        {/* ── Brand header ─────────────────────────────────────────── */}
        <header className="text-center mb-10">
          <div
            className="w-20 h-20 rounded-full mx-auto mb-5 overflow-hidden"
            style={{ boxShadow: `0 0 0 2px ${SAGE}30` }}
          >
            <Image
              src="/photos/hero.jpg"
              alt="Blazed Outfitters"
              width={80}
              height={80}
              unoptimized
              className="w-full h-full object-cover"
            />
          </div>
          <h1
            className="font-heading text-[3rem] leading-none text-ink mb-2"
            style={{ letterSpacing: '-0.02em' }}
          >
            Blazed Outfitters
          </h1>
          <div className="flex items-center justify-center gap-3 mb-1">
            <div className="h-px w-8" style={{ background: `${SAGE}50` }} />
            <p className="font-body text-[10px] tracking-[0.3em] uppercase" style={{ color: SAGE }}>
              Stay Blazed. Stay Low.
            </p>
            <div className="h-px w-8" style={{ background: `${SAGE}50` }} />
          </div>
          <p className="font-body text-[11px] text-ink3/60">Frankfurt am Main · Cannabis-Streetwear</p>
        </header>

        {/* ── Mary Jane Berlin 2026 — featured ─────────────────────── */}
        <Link
          href="/mary-jane-2026"
          className="group block mb-5 relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
          style={{ backgroundColor: MJ_BG }}
          aria-label="Mary Jane Berlin 2026 — Stand E36"
        >
          {/* lime left bar */}
          <div className="absolute left-0 top-0 bottom-0 w-1" style={{ background: LIME }} aria-hidden="true" />

          <div className="pl-5 pr-5 py-5 flex items-center justify-between">
            <div>
              <span
                className="font-body text-[8px] tracking-[0.4em] uppercase block mb-1.5"
                style={{ color: LIME }}
              >
                11.–14. Juni 2026 · Messe Berlin
              </span>
              <span className="font-heading text-[1.3rem] text-paper leading-tight block">
                Mary Jane Berlin 2026
              </span>
              <span className="font-body text-[11px] mt-1 block" style={{ color: 'rgba(237,232,223,0.45)' }}>
                Stand E36 · Limitierte Drops · Live-Printing
              </span>
            </div>
            <span
              className="font-body text-lg ml-4 flex-shrink-0 transition-transform duration-300 group-hover:translate-x-1.5"
              style={{ color: LIME }}
              aria-hidden="true"
            >
              →
            </span>
          </div>
        </Link>

        <Link
          href="/gewinnspiel/highnachtsmarkt"
          className="group mb-5 block border-l-[3px] border-[#c8f030] bg-[#1C1914] px-5 py-4 text-paper shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="font-body text-[8px] uppercase tracking-[0.28em] text-[#c8f030]">Gewinnspiel</span>
          <span className="mt-1 block font-heading text-[1.2rem] leading-tight">Highnachtsmarkt Ticket + T-Shirt</span>
          <span className="mt-1 block font-body text-[10px] text-paper/55">Ein Ticket für den 5. oder 6. Dezember</span>
        </Link>

        {/* ── Main links ───────────────────────────────────────────── */}
        <nav aria-label="Hauptlinks" className="space-y-2.5 mb-8">
          {MAIN_LINKS.map(({ label, sub, href, icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center justify-between bg-white border-l-[3px] px-4 py-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
              style={{ borderLeftColor: SAGE }}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className="w-9 h-9 flex items-center justify-center flex-shrink-0 text-base rounded-sm"
                  style={{ background: `${SAGE}12` }}
                  aria-hidden="true"
                >
                  {icon}
                </div>
                <div>
                  <span
                    className="font-heading text-[1.05rem] block leading-tight transition-colors duration-200"
                    style={{ color: '#1C1914' }}
                  >
                    {label}
                  </span>
                  <span className="font-body text-[10px] text-ink3/65 tracking-wide">{sub}</span>
                </div>
              </div>
              <span
                className="font-body text-sm transition-all duration-300 group-hover:translate-x-0.5 flex-shrink-0"
                style={{ color: `${SAGE}60` }}
                aria-hidden="true"
              >
                →
              </span>
            </Link>
          ))}
        </nav>

        {/* ── Section label ────────────────────────────────────────── */}
        <p
          className="font-body text-[8px] tracking-[0.35em] uppercase text-center mb-3"
          style={{ color: `${SAGE}80` }}
        >
          Folge uns
        </p>

        {/* ── Social links — 3-column grid ─────────────────────────── */}
        <div className="grid grid-cols-3 gap-2.5 mb-10">
          {SOCIAL_LINKS.map(({ label, handle, href }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white shadow-sm py-4 px-2 text-center border-t-[2px] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
              style={{ borderTopColor: SAGE }}
            >
              <span
                className="font-heading text-sm block leading-tight mb-0.5 transition-colors duration-200"
                style={{ color: '#1C1914' }}
              >
                {label}
              </span>
              <span className="font-body text-[9px] text-ink3/50 block">{handle}</span>
            </a>
          ))}
        </div>

        {/* ── Contact ──────────────────────────────────────────────── */}
        <div className="text-center">
          <a
            href="mailto:info@blazedoutfitters.com"
            className="bio-contact-link font-body text-[11px] tracking-[0.18em] uppercase"
          >
            info@blazedoutfitters.com
          </a>
          <p className="font-body text-[9px] text-ink3/35 mt-3 tracking-wide">Mo–Fr · innerhalb von 24 Stunden</p>
        </div>

      </div>
    </main>
  );
}
