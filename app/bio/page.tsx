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

const MAIN_LINKS = [
  {
    label: 'Online Shop',
    sub: 'Hoodies, T-Shirts, Accessoires',
    href: '/shop',
    icon: '🛍️',
  },
  {
    label: 'Kollektionen',
    sub: 'Timeless · REDEFINED · Blazed Ritual',
    href: '/kollektionen',
    icon: '✦',
  },
  {
    label: 'Lookbook',
    sub: 'SS26 Editorial',
    href: '/lookbook',
    icon: '📸',
  },
  {
    label: 'Magazin',
    sub: 'Stories, Culture & Drops',
    href: '/magazin',
    icon: '📖',
  },
  {
    label: 'Zusammenarbeit',
    sub: 'B2B · Print · Wholesale',
    href: '/zusammenarbeit',
    icon: '🤝',
  },
] as const;

const SOCIAL_LINKS = [
  {
    label: 'Instagram',
    handle: '@blazedoutfitters',
    href: 'https://instagram.com/blazedoutfitters',
  },
  {
    label: 'TikTok',
    handle: '@blazedoutfitters',
    href: 'https://tiktok.com/@blazedoutfitters',
  },
  {
    label: 'Pinterest',
    handle: 'blazedoutfitters',
    href: 'https://pinterest.com/blazedoutfitters',
  },
] as const;

export default function BioPage() {
  return (
    <main className="bg-paper min-h-screen">
      <div className="max-w-md mx-auto px-5 pt-12 pb-20">

        {/* ── Brand header ───────────────────────────────────────────── */}
        <header className="text-center mb-10">
          <Image
            src="/photos/hero.jpg"
            alt="Blazed Outfitters"
            width={72}
            height={72}
            unoptimized
            className="rounded-full mx-auto mb-5 object-cover"
            style={{ aspectRatio: '1/1' }}
          />
          <h1
            className="font-heading text-[2.8rem] leading-none text-ink mb-2"
            style={{ letterSpacing: '-0.02em' }}
          >
            Blazed Outfitters
          </h1>
          <p className="font-body text-xs text-ink3 tracking-[0.2em] uppercase mb-1">
            Stay Blazed. Stay Low.
          </p>
          <p className="font-body text-xs text-ink3/60">
            Cannabis-Streetwear · Frankfurt am Main
          </p>
        </header>

        {/* ── Mary Jane Berlin 2026 — featured ───────────────────────── */}
        <Link
          href="/mary-jane-2026"
          className="group block mb-4 p-5 relative overflow-hidden border border-ink/10 bg-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/20"
          aria-label="Mary Jane Berlin 2026 — Stand E36"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="font-body text-[8px] tracking-[0.35em] uppercase block mb-1 text-[#c8f030]">
                11.–14. Juni 2026 · Messe Berlin
              </span>
              <span className="font-heading text-[1.2rem] text-paper leading-tight block">
                Mary Jane Berlin 2026
              </span>
              <span className="font-body text-[11px] text-paper/50 mt-0.5 block">
                Stand E36 · Limitierte Drops · Live-Printing
              </span>
            </div>
            <span
              className="font-body text-base ml-4 flex-shrink-0 transition-transform duration-300 group-hover:translate-x-1 text-[#c8f030]"
              aria-hidden="true"
            >
              →
            </span>
          </div>
        </Link>

        {/* ── Main links ─────────────────────────────────────────────── */}
        <nav aria-label="Hauptlinks" className="space-y-2 mb-8">
          {MAIN_LINKS.map(({ label, sub, href, icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center justify-between border border-ink/10 bg-paper2 px-4 py-3.5 transition-all duration-300 hover:border-ink/20 hover:bg-paper3 hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3">
                <span className="text-base w-6 text-center opacity-50 group-hover:opacity-80 transition-opacity" aria-hidden="true">
                  {icon}
                </span>
                <div>
                  <span className="font-heading text-[1rem] text-ink/75 block leading-tight group-hover:text-ink transition-colors duration-200">
                    {label}
                  </span>
                  <span className="font-body text-[10px] text-ink3/60 tracking-wide">
                    {sub}
                  </span>
                </div>
              </div>
              <span
                className="font-body text-sm text-ink/20 group-hover:text-ink/50 transition-all duration-300 group-hover:translate-x-0.5"
                aria-hidden="true"
              >
                →
              </span>
            </Link>
          ))}
        </nav>

        {/* ── Divider ────────────────────────────────────────────────── */}
        <div className="relative mb-6">
          <div className="border-t border-ink/10" />
          <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-paper px-3 font-body text-[8px] tracking-[0.3em] uppercase text-ink3/50">
            Social
          </span>
        </div>

        {/* ── Social links ───────────────────────────────────────────── */}
        <nav aria-label="Social Media" className="space-y-2 mb-10">
          {SOCIAL_LINKS.map(({ label, handle, href }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between border border-ink/8 bg-paper2 px-4 py-3 transition-all duration-300 hover:border-ink/18 hover:bg-paper3 hover:-translate-y-0.5"
            >
              <span className="font-body text-sm text-ink/60 group-hover:text-ink transition-colors duration-200">
                {label}
              </span>
              <span className="font-body text-[11px] text-ink3/50 group-hover:text-ink3 transition-colors duration-200">
                {handle}
              </span>
            </a>
          ))}
        </nav>

        {/* ── Contact ────────────────────────────────────────────────── */}
        <div className="text-center">
          <a
            href="mailto:info@blazedoutfitters.com"
            className="bio-contact-link font-body text-[11px] tracking-[0.18em] uppercase transition-colors duration-200"
          >
            info@blazedoutfitters.com
          </a>
          <p className="font-body text-[9px] text-ink3/40 mt-4 tracking-wide">
            Mo–Fr · innerhalb von 24 Stunden
          </p>
        </div>

      </div>
    </main>
  );
}
