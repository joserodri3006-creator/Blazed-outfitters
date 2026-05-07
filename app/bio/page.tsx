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

const ACCENT = '#c8f030';

const MAIN_LINKS = [
  {
    label: 'Online Shop',
    sub: 'Hoodies, T-Shirts, Accessoires',
    href: '/shop',
    icon: '🛍️',
    external: false,
  },
  {
    label: 'Kollektionen',
    sub: 'Timeless · REDEFINED · Blazed Ritual',
    href: '/kollektionen',
    icon: '✦',
    external: false,
  },
  {
    label: 'Lookbook',
    sub: 'SS26 Editorial',
    href: '/lookbook',
    icon: '📸',
    external: false,
  },
  {
    label: 'Magazin',
    sub: 'Stories, Culture & Drops',
    href: '/magazin',
    icon: '📖',
    external: false,
  },
  {
    label: 'Zusammenarbeit',
    sub: 'B2B · Print · Wholesale',
    href: '/zusammenarbeit',
    icon: '🤝',
    external: false,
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
    <main className="bg-ink min-h-screen text-paper">
      <div className="max-w-md mx-auto px-5 pt-12 pb-20">

        {/* ── Brand header ───────────────────────────────────────────── */}
        <header className="text-center mb-10">
          <Image
            src="/photos/hero.jpg"
            alt="Blazed Outfitters"
            width={72}
            height={72}
            unoptimized
            className="rounded-full mx-auto mb-5 object-cover grayscale contrast-110"
            style={{ aspectRatio: '1/1' }}
          />
          <h1
            className="font-heading text-[2.8rem] leading-none text-paper mb-2"
            style={{ letterSpacing: '-0.02em' }}
          >
            Blazed Outfitters
          </h1>
          <p className="font-body text-xs text-paper/35 tracking-[0.2em] uppercase mb-1">
            Stay Blazed. Stay Low.
          </p>
          <p className="font-body text-xs text-paper/25">
            Cannabis-Streetwear · Frankfurt am Main
          </p>
        </header>

        {/* ── Mary Jane Berlin 2026 — featured ───────────────────────── */}
        <Link
          href="/mary-jane-2026"
          className="group block mb-4 p-5 relative overflow-hidden border transition-all duration-300 hover:-translate-y-0.5"
          style={{ borderColor: `${ACCENT}35`, background: `${ACCENT}08` }}
          aria-label="Mary Jane Berlin 2026 — Stand E36"
        >
          {/* left accent bar */}
          <div
            className="absolute left-0 top-0 bottom-0 w-[2px]"
            style={{ background: ACCENT }}
            aria-hidden="true"
          />
          <div className="flex items-center justify-between pl-1">
            <div>
              <span
                className="font-body text-[8px] tracking-[0.35em] uppercase block mb-1"
                style={{ color: ACCENT }}
              >
                11.–14. Juni 2026 · Messe Berlin
              </span>
              <span className="font-heading text-[1.25rem] text-paper leading-tight block">
                Mary Jane Berlin 2026
              </span>
              <span className="font-body text-[11px] text-paper/40 mt-0.5 block">
                Stand E36 · Limitierte Drops · Live-Printing
              </span>
            </div>
            <span
              className="font-body text-base ml-4 flex-shrink-0 transition-transform duration-300 group-hover:translate-x-1"
              style={{ color: ACCENT }}
              aria-hidden="true"
            >
              →
            </span>
          </div>
        </Link>

        {/* ── Main links ─────────────────────────────────────────────── */}
        <nav aria-label="Hauptlinks" className="space-y-2 mb-8">
          {MAIN_LINKS.map(({ label, sub, href, icon, external }) => {
            const Tag = external ? 'a' : Link;
            const extraProps = external
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {};
            return (
              <Tag
                key={href}
                href={href}
                {...(extraProps as object)}
                className="group flex items-center justify-between border border-paper/8 px-4 py-3.5 transition-all duration-300 hover:border-paper/20 hover:-translate-y-0.5 hover:bg-paper/[0.03]"
              >
                <div className="flex items-center gap-3">
                  <span className="text-base w-6 text-center opacity-50 group-hover:opacity-75 transition-opacity" aria-hidden="true">
                    {icon}
                  </span>
                  <div>
                    <span className="font-heading text-[1rem] text-paper/80 block leading-tight group-hover:text-paper transition-colors duration-200">
                      {label}
                    </span>
                    <span className="font-body text-[10px] text-paper/28 tracking-wide">
                      {sub}
                    </span>
                  </div>
                </div>
                <span
                  className="font-body text-sm text-paper/20 group-hover:text-paper/45 transition-all duration-300 group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  →
                </span>
              </Tag>
            );
          })}
        </nav>

        {/* ── Divider ────────────────────────────────────────────────── */}
        <div className="relative mb-6">
          <div className="border-t border-paper/8" />
          <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-ink px-3 font-body text-[8px] tracking-[0.3em] uppercase text-paper/20">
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
              className="group flex items-center justify-between border border-paper/6 px-4 py-3 transition-all duration-300 hover:border-paper/16 hover:-translate-y-0.5"
            >
              <span className="font-body text-sm text-paper/55 group-hover:text-paper/80 transition-colors duration-200">
                {label}
              </span>
              <span className="font-body text-[11px] text-paper/25 group-hover:text-paper/40 transition-colors duration-200">
                {handle}
              </span>
            </a>
          ))}
        </nav>

        {/* ── Contact ────────────────────────────────────────────────── */}
        <div className="text-center">
          <a
            href="mailto:info@blazedoutfitters.com"
            className="font-body text-[11px] tracking-[0.18em] uppercase transition-colors duration-200"
            style={{
              color: `${ACCENT}55`,
              borderBottom: `1px solid ${ACCENT}20`,
              paddingBottom: '2px',
            }}
            onMouseOver={(e) => (e.currentTarget.style.color = ACCENT)}
            onMouseOut={(e) => (e.currentTarget.style.color = `${ACCENT}55`)}
          >
            info@blazedoutfitters.com
          </a>
          <p className="font-body text-[9px] text-paper/15 mt-4 tracking-wide">
            Mo–Fr · innerhalb von 24 Stunden
          </p>
        </div>

      </div>
    </main>
  );
}
