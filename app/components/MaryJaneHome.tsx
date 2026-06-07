import Image from 'next/image';
import Link from 'next/link';
import { COLLECTIONS } from '@/lib/collections';
import { getProductsFiltered } from '@/lib/woocommerce';
import type { WooProduct } from '@/lib/woocommerce';
import NewsletterForm from './NewsletterForm';

const BADGE_STYLES: Record<string, string> = {
  Newest: "bg-sage text-paper",
  Limited: "bg-[#B8A040] text-ink",
  Collab: "bg-paper/10 text-paper border border-paper/20",
  Droplane: "bg-paper text-ink",
};

export default async function MaryJaneHome() {
  const { products: hotProducts } = await getProductsFiltered({
    per_page: 8,
    orderby: 'popularity',
    order: 'desc',
  }).catch(() => ({ products: [] as WooProduct[], total: 0 }));

  const featuredProducts = hotProducts.slice(0, 4);
  const [hero, ...rest] = COLLECTIONS;
  const [col2, col3, col4, col5, col6] = rest;

  return (
    <main className="flex-1" style={{ background: '#06060a', color: '#f0f0e8' }}>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section
        className="relative flex flex-col justify-between overflow-hidden"
        style={{ minHeight: '100dvh', background: '#06060a' }}
      >
        {/* Lime radial glow — bottom-left atmosphere */}
        <div
          className="absolute pointer-events-none"
          style={{
            inset: 0,
            background: 'radial-gradient(ellipse 70% 55% at 0% 100%, rgba(200,240,48,0.08) 0%, transparent 60%)',
          }}
          aria-hidden="true"
        />

        {/* Left accent stripe */}
        <div
          className="fixed left-0 top-0 bottom-0 z-50"
          style={{ width: '3px', background: '#c8f030' }}
          aria-hidden="true"
        />

        {/* Top nav strip */}
        <div className="relative z-10 flex items-center justify-between pl-10 pr-6 pt-8">
          <span
            className="text-[10px] uppercase tracking-[0.45em]"
            style={{ fontFamily: 'var(--font-col-heading)', color: 'rgba(240,240,232,0.35)' }}
          >
            Blazed Outfitters
          </span>
          <Link
            href="/shop"
            className="text-[9px] uppercase tracking-[0.3em] transition-opacity hover:opacity-60"
            style={{ fontFamily: 'var(--font-col-body)', color: '#c8f030' }}
          >
            Shop →
          </Link>
        </div>

        {/* Main hero content */}
        <div className="relative z-10 flex flex-col pl-10 pr-6 pb-16 mt-auto">
          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-8">
            <div style={{ width: '28px', height: '1px', background: '#c8f030' }} aria-hidden="true" />
            <p
              className="text-[9px] uppercase tracking-[0.4em]"
              style={{ fontFamily: 'var(--font-col-body)', color: '#c8f030' }}
            >
              11.–14. Juni 2026 · Messe Berlin
            </p>
          </div>

          {/* Main headline */}
          <h1
            className="uppercase leading-[0.85] mb-8 select-none"
            style={{ fontFamily: 'var(--font-col-heading)', letterSpacing: '-0.02em' }}
            aria-label="Mary Jane Berlin 2026"
          >
            <span
              className="block"
              style={{ fontSize: 'clamp(4.5rem, 21vw, 11rem)', color: '#f0f0e8' }}
            >
              Mary
            </span>
            <span
              className="block"
              style={{ fontSize: 'clamp(4.5rem, 21vw, 11rem)', color: '#c8f030' }}
            >
              Jane
            </span>
            <span
              className="block"
              style={{ fontSize: 'clamp(4.5rem, 21vw, 11rem)', color: 'rgba(240,240,232,0.18)' }}
            >
              Berlin
            </span>
            <span
              className="block"
              style={{ fontSize: 'clamp(3rem, 13vw, 7rem)', color: 'rgba(240,240,232,0.12)', lineHeight: 1 }}
            >
              2026
            </span>
          </h1>

          {/* Subline */}
          <p
            className="mb-10 max-w-xs"
            style={{ fontFamily: 'var(--font-col-body)', fontSize: '13px', color: 'rgba(240,240,232,0.5)', lineHeight: 1.7 }}
          >
            Blazed Outfitters × Brandary —<br />
            <span style={{ color: 'rgba(240,240,232,0.75)' }}>Wir sind dabei.</span>
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/lp/mary-jane-2026"
              className="inline-flex items-center justify-center transition-opacity hover:opacity-85 active:opacity-70"
              style={{
                background: '#c8f030',
                color: '#06060a',
                fontFamily: 'var(--font-col-heading)',
                fontSize: '0.85rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontWeight: 700,
                padding: '16px 28px',
              }}
            >
              Exklusiv-Code holen →
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center transition-colors hover:border-[#c8f030] hover:text-[#c8f030]"
              style={{
                border: '1px solid rgba(240,240,232,0.2)',
                color: 'rgba(240,240,232,0.6)',
                fontFamily: 'var(--font-col-heading)',
                fontSize: '0.85rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontWeight: 700,
                padding: '16px 28px',
              }}
            >
              Zum Shop
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-7 right-6 flex flex-col items-center gap-1.5 z-10">
          <div className="animate-bounce" aria-label="Scroll">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'rgba(200,240,48,0.3)' }}>
              <path d="M12 5v14" /><path d="M5 13l7 7 7-7" />
            </svg>
          </div>
        </div>
      </section>

      {/* ── CODE STRIP ───────────────────────────────────────────────────── */}
      <Link
        href="/lp/mary-jane-2026"
        className="block group"
        style={{ background: '#c8f030' }}
      >
        <div className="flex items-center justify-center gap-8 py-4 px-6 overflow-hidden">
          <p
            className="text-center text-[11px] uppercase tracking-[0.4em] group-hover:tracking-[0.5em] transition-all duration-300"
            style={{ fontFamily: 'var(--font-col-heading)', color: '#06060a', fontWeight: 700 }}
          >
            Exklusiv-Code:&nbsp;&nbsp;MARYJANE15&nbsp;&nbsp;·&nbsp;&nbsp;15 % auf alles im Shop&nbsp;&nbsp;·&nbsp;&nbsp;Nur diese Woche →
          </p>
        </div>
      </Link>

      {/* ── EVENT INFO ───────────────────────────────────────────────────── */}
      <section style={{ background: '#0b0b10', borderBottom: '1px solid rgba(200,240,48,0.08)' }}>
        <div className="max-w-7xl mx-auto grid md:grid-cols-2">

          {/* Left: copy */}
          <div className="flex flex-col justify-center px-10 py-16 md:py-20 lg:px-16">
            <p
              className="text-[9px] uppercase tracking-[0.45em] mb-8"
              style={{ fontFamily: 'var(--font-col-body)', color: '#c8f030' }}
            >
              Blazed × Mary Jane
            </p>
            <h2
              className="uppercase leading-tight mb-6"
              style={{ fontFamily: 'var(--font-col-heading)', fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, color: '#f0f0e8' }}
            >
              Wir sind dieses<br />
              Jahr dabei.
            </h2>
            <p
              className="mb-8 max-w-sm leading-relaxed"
              style={{ fontFamily: 'var(--font-col-body)', fontSize: '13px', color: 'rgba(240,240,232,0.5)' }}
            >
              Zusammen mit unserem Partner Brandary sind Blazed Outfitters erstmals auf der Mary Jane Berlin vertreten — Europas größter Cannabis Expo. Komm vorbei, schau dir unsere Pieces an und hol dir deinen Exklusiv-Code.
            </p>
            <Link
              href="/lp/mary-jane-2026"
              className="self-start text-[10px] uppercase tracking-[0.3em] pb-1 transition-colors hover:text-[#c8f030]"
              style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.35)', borderBottom: '1px solid rgba(240,240,232,0.15)' }}
            >
              Code holen →
            </Link>
          </div>

          {/* Right: event facts */}
          <div
            className="flex flex-col justify-center px-10 py-16 md:py-20 lg:px-16 gap-8"
            style={{ background: 'rgba(200,240,48,0.04)', borderLeft: '1px solid rgba(200,240,48,0.08)' }}
          >
            {[
              { label: 'Datum', value: '11.–14. Juni 2026' },
              { label: 'Ort', value: 'Messe Berlin · Halle 4.1' },
              { label: 'Eintritt', value: 'Ticket auf maryjane.de' },
              { label: 'Exklusiv-Code', value: 'MARYJANE15 · 15 % Rabatt' },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-2">
                <p
                  className="text-[8px] uppercase tracking-[0.45em]"
                  style={{ fontFamily: 'var(--font-col-body)', color: '#c8f030' }}
                >
                  {label}
                </p>
                <p
                  className="text-base uppercase tracking-wide"
                  style={{ fontFamily: 'var(--font-col-heading)', fontWeight: 700, color: '#f0f0e8' }}
                >
                  {value}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ── SHOP BY KOLLEKTION ───────────────────────────────────────────── */}
      <section style={{ background: '#06060a', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '12px', paddingRight: '12px' }}>
        <div className="max-w-7xl mx-auto">

          <div className="flex items-end justify-between py-8 px-1">
            <p
              className="text-[10px] tracking-[0.5em] uppercase"
              style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.3)' }}
            >
              Shop by Kollektion
            </p>
            <Link
              href="/kollektionen"
              className="text-[10px] tracking-widest uppercase transition-colors hover:text-[#c8f030]"
              style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.3)', borderBottom: '1px solid rgba(240,240,232,0.15)', paddingBottom: '2px' }}
            >
              Alle →
            </Link>
          </div>

          {/* Hero collection — full width */}
          <Link
            href={`/kollektionen/${hero.slug}`}
            className="group relative block w-full overflow-hidden mb-3"
            style={{ aspectRatio: '16/7' }}
          >
            <Image src={hero.photo} alt={hero.name} fill sizes="100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(6,6,10,0.85) 0%, rgba(6,6,10,0.4) 50%, transparent 100%)' }} />
            {hero.badge && (
              <span
                className={`absolute top-5 left-5 px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${BADGE_STYLES[hero.badge] ?? ''}`}
                style={{ fontFamily: 'var(--font-col-body)' }}
              >
                {hero.badge}
              </span>
            )}
            <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
              <h2
                className="uppercase leading-none mb-3"
                style={{ fontFamily: 'var(--font-col-heading)', fontSize: 'clamp(3rem, 8vw, 7rem)', fontWeight: 800, color: '#f0f0e8' }}
              >
                {hero.name}
              </h2>
              <p className="text-sm italic mb-6" style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.4)' }}>
                {hero.tagline}
              </p>
              <span
                className="text-[10px] tracking-[0.3em] uppercase pb-1 w-fit transition-colors group-hover:text-[#c8f030] group-hover:border-[#c8f030]"
                style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.5)', borderBottom: '1px solid rgba(240,240,232,0.25)' }}
              >
                Entdecken →
              </span>
            </div>
          </Link>

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            {[col2, col3].map((col) => col && (
              <Link key={col.slug} href={`/kollektionen/${col.slug}`} className="group relative block overflow-hidden" style={{ aspectRatio: '4/3' }}>
                <Image src={col.photo} alt={col.name} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(6,6,10,0.92) 0%, rgba(6,6,10,0.2) 50%, transparent 100%)' }} />
                {col.badge && (
                  <span className={`absolute top-4 left-4 px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${BADGE_STYLES[col.badge] ?? ''}`} style={{ fontFamily: 'var(--font-col-body)' }}>
                    {col.badge}
                  </span>
                )}
                <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
                  <h2 className="uppercase leading-none mb-2" style={{ fontFamily: 'var(--font-col-heading)', fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 800, color: '#f0f0e8' }}>
                    {col.name}
                  </h2>
                  <p className="text-xs italic mb-4" style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.35)' }}>{col.tagline}</p>
                  <span className="text-[9px] tracking-[0.3em] uppercase pb-0.5 w-fit transition-colors group-hover:text-[#c8f030]" style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.45)', borderBottom: '1px solid rgba(240,240,232,0.2)' }}>
                    Entdecken →
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Row 3 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[col4, col5].map((col) => col && (
              <Link
                key={col.slug}
                href={col.externalUrl ?? `/kollektionen/${col.slug}`}
                {...(col.externalUrl ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="group relative block overflow-hidden"
                style={{ aspectRatio: '4/3' }}
              >
                <Image src={col.photo} alt={col.name} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(6,6,10,0.92) 0%, rgba(6,6,10,0.2) 50%, transparent 100%)' }} />
                {col.badge && (
                  <span className={`absolute top-4 left-4 px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${BADGE_STYLES[col.badge] ?? ''}`} style={{ fontFamily: 'var(--font-col-body)' }}>
                    {col.badge}
                  </span>
                )}
                <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
                  <h2 className="uppercase leading-none mb-2" style={{ fontFamily: 'var(--font-col-heading)', fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', fontWeight: 800, color: '#f0f0e8' }}>
                    {col.name}
                  </h2>
                  <p className="text-xs italic mb-4" style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.35)' }}>{col.tagline}</p>
                  <span className="text-[9px] tracking-[0.3em] uppercase pb-0.5 w-fit transition-colors group-hover:text-[#c8f030]" style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.45)', borderBottom: '1px solid rgba(240,240,232,0.2)' }}>
                    {col.externalUrl ? 'Auf Droplane →' : 'Entdecken →'}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Jasis Drama spotlight */}
          {col6 && (
            <Link
              href={`/kollektionen/${col6.slug}`}
              className="group relative mt-3 flex flex-col sm:flex-row overflow-hidden"
              style={{ background: '#0f0d0a', border: '1px solid rgba(196,149,106,0.15)' }}
            >
              <div className="flex flex-col justify-center p-8 md:p-10 sm:w-1/2">
                <div className="flex items-center gap-3 mb-6">
                  <span
                    className="px-2 py-0.5 text-[8px] tracking-[0.3em] uppercase font-bold border"
                    style={{ fontFamily: 'var(--font-col-body)', color: '#C4956A', borderColor: '#C4956A50', backgroundColor: '#C4956A10' }}
                  >
                    {col6.badge}
                  </span>
                  <span className="text-[9px] tracking-[0.25em] uppercase" style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.25)' }}>
                    Feature Kollektion
                  </span>
                </div>
                <h2 className="leading-none mb-3" style={{ fontFamily: 'var(--font-col-heading)', fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 800, color: '#f5f0e8' }}>
                  JASIS<span style={{ color: '#C4956A' }}>.</span><br className="sm:hidden" />DRAMA
                </h2>
                <p className="text-sm italic mb-6" style={{ fontFamily: 'var(--font-col-body)', color: '#C4956A90' }}>{col6.tagline}</p>
                <p className="text-sm leading-relaxed mb-8 max-w-xs" style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.35)' }}>{col6.teaser}</p>
                <span className="text-[9px] tracking-[0.3em] uppercase pb-0.5 w-fit" style={{ fontFamily: 'var(--font-col-body)', color: '#C4956A', borderBottom: '1px solid #C4956A40' }}>
                  Entdecken →
                </span>
              </div>
              <div className="relative sm:w-1/2" style={{ aspectRatio: '4/3' }}>
                <Image src={col6.photo} alt={col6.name} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
            </Link>
          )}

        </div>
      </section>

      {/* ── START HERE ───────────────────────────────────────────────────── */}
      {featuredProducts.length > 0 && (
        <section style={{ background: '#0b0b10', paddingTop: '64px', paddingBottom: '64px', paddingLeft: '24px', paddingRight: '24px' }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-[10px] tracking-[0.5em] uppercase mb-3" style={{ fontFamily: 'var(--font-col-body)', color: '#c8f030' }}>
                  Bestseller
                </p>
                <h2 className="uppercase leading-none" style={{ fontFamily: 'var(--font-col-heading)', fontSize: 'clamp(2rem, 5vw, 4rem)', fontWeight: 800, color: '#f0f0e8' }}>
                  Start Here
                </h2>
              </div>
              <Link
                href="/shop"
                className="hidden sm:block text-[10px] tracking-widest uppercase pb-0.5 transition-colors hover:text-[#c8f030]"
                style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.3)', borderBottom: '1px solid rgba(240,240,232,0.15)' }}
              >
                Alle Produkte →
              </Link>
            </div>
            <p className="mb-10 text-sm" style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.3)' }}>
              Unsere beliebtesten Pieces — jetzt mit Mary Jane Code 15 % günstiger.
            </p>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredProducts.map((p) => (
                <Link key={p.slug} href={`/shop/${p.slug}`} className="group block">
                  <div className="mb-3 transition-[filter] duration-300 group-hover:drop-shadow-[4px_4px_0_rgba(200,240,48,0.3)]">
                    <div
                      className="relative aspect-square overflow-hidden"
                      style={{
                        background: 'rgba(240,240,232,0.04)',
                        clipPath: 'polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)',
                      }}
                    >
                      {p.images[0]?.src ? (
                        <Image
                          src={p.images[0].src}
                          alt={p.images[0].alt || p.name}
                          fill
                          unoptimized
                          sizes="(min-width: 1024px) 25vw, 50vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center" style={{ color: 'rgba(240,240,232,0.1)', fontSize: '2rem' }}>–</div>
                      )}
                      {p.stock_status === 'outofstock' && (
                        <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(6,6,10,0.7)' }}>
                          <span className="text-[10px] tracking-widest uppercase" style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.45)' }}>Ausverkauft</span>
                        </div>
                      )}
                      <div
                        className="absolute top-0 right-0 w-3.5 h-3.5 pointer-events-none"
                        style={{ background: '#c8f030', clipPath: 'polygon(100% 0, 0 0, 100% 100%)' }}
                      />
                    </div>
                  </div>
                  <p className="text-[9px] tracking-[0.4em] uppercase mb-1" style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.3)' }}>
                    {p.categories[0]?.name ?? 'Blazed Outfitters'}
                  </p>
                  <p
                    className="text-base leading-snug mb-1 transition-colors duration-200 group-hover:text-[#c8f030]"
                    style={{ fontFamily: 'var(--font-col-heading)', fontWeight: 700, color: '#f0f0e8' }}
                  >
                    {p.name}
                  </p>
                  <p className="text-sm font-semibold" style={{ fontFamily: 'var(--font-col-body)', color: '#c8f030' }}>
                    {p.price ? `€${p.price}` : '—'}
                  </p>
                </Link>
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link
                href="/lp/mary-jane-2026"
                className="inline-flex items-center justify-center h-12 px-12 transition-opacity hover:opacity-80"
                style={{
                  background: '#c8f030',
                  color: '#06060a',
                  fontFamily: 'var(--font-col-heading)',
                  fontSize: '0.85rem',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                15 % Code holen → MARYJANE15
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── NEWSLETTER ───────────────────────────────────────────────────── */}
      <section style={{ background: '#06060a', paddingTop: '96px', paddingBottom: '96px', paddingLeft: '24px', paddingRight: '24px', borderTop: '1px solid rgba(200,240,48,0.08)' }}>
        <div className="max-w-xl mx-auto text-center">
          <p className="text-[9px] tracking-[0.5em] uppercase mb-6" style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.25)' }}>
            Inner Circle
          </p>
          <h2 className="uppercase leading-tight mb-4" style={{ fontFamily: 'var(--font-col-heading)', fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, color: '#f0f0e8' }}>
            Sei dabei.
          </h2>
          <p className="text-sm mb-4" style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.35)' }}>
            Drops. Deals. Kein Spam.
          </p>
          <span className="inline-block mb-8 px-3 py-1 text-[9px] tracking-widest uppercase" style={{ background: '#c8f030', color: '#06060a', fontFamily: 'var(--font-col-body)', fontWeight: 700 }}>
            15 % auf deine erste Bestellung
          </span>
          <NewsletterForm />
          <p className="text-[10px] mt-5 tracking-wide" style={{ fontFamily: 'var(--font-col-body)', color: 'rgba(240,240,232,0.18)' }}>
            Jederzeit abmeldbar · DSGVO-konform
          </p>
        </div>
      </section>

    </main>
  );
}
