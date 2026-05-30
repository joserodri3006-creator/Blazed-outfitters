import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Anton, DM_Sans } from 'next/font/google';
import { getEvent } from '@/lib/events';
import CopyButton from './CopyButton';

const anton = Anton({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-lp-heading',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-lp-body',
  weight: ['400', '500'],
});

type Props = { params: Promise<{ event: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { event: slug } = await params;
  const ev = getEvent(slug);
  if (!ev) return {};
  return {
    title: { absolute: `Blazed Outfitters × ${ev.name}` },
    description: ev.subline,
    robots: { index: false, follow: false },
    openGraph: {
      title: `Blazed Outfitters × ${ev.name}`,
      description: ev.subline,
      images: [{ url: '/images/lp-hero.jpg', width: 1200, height: 630 }],
    },
  };
}

/* Split "Culture Over Hype." → ["CULTURE", "OVER", "HYPE"] + period flag */
function parseHeadline(text: string): { words: string[]; period: boolean } {
  const period = text.trimEnd().endsWith('.');
  const words = text.replace(/\.$/, '').trim().split(/\s+/);
  return { words, period };
}

export default async function EventLandingPage({ params }: Props) {
  const { event: slug } = await params;
  const ev = getEvent(slug);
  if (!ev) redirect('/');

  const { words, period } = parseHeadline(ev.headline);

  return (
    <div
      className={`${anton.variable} ${dmSans.variable}`}
      style={{ background: '#0a0a0a', color: '#f0ede8', fontFamily: 'var(--font-lp-body)', minHeight: '100vh' }}
    >
      {/* Fixed left green accent border — visual anchor from the flyer */}
      <div
        className="fixed left-0 top-0 bottom-0 z-50"
        style={{ width: '4px', background: '#2d7a3a' }}
        aria-hidden="true"
      />

      {/* ── HERO ──────────────────────────────────────────────────────── */}
      <section
        className="relative flex flex-col pl-8 pr-6 pt-10 pb-16"
        style={{
          minHeight: '100dvh',
          // Event photo: place at /public/images/lp-hero.jpg
          // Fallback: /photos/editorial.jpg until replaced
          backgroundImage: 'url(/images/lp-hero.jpg), url(/photos/editorial.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center top',
        }}
      >
        {/* Dark gradient overlay — heavier at bottom so text is always legible */}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.55) 40%, rgba(0,0,0,0.96) 75%, #0a0a0a 100%)' }}
          aria-hidden="true"
        />

        {/* Film grain overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: 0.045,
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='250' height='250'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='250' height='250' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
          aria-hidden="true"
        />

        {/* ── Content ── */}
        <div className="relative z-10 flex flex-col flex-1">

          {/* Top brand mark */}
          <div className="mb-auto">
            <p
              className="text-[9px] uppercase mb-2"
              style={{ letterSpacing: '0.4em', color: 'rgba(240,237,232,0.35)', fontFamily: 'var(--font-lp-body)' }}
            >
              Streetwear for Cannabis Culture &amp; Lifestyle
            </p>
            <p
              className="text-[13px] uppercase"
              style={{ fontFamily: 'var(--font-lp-heading)', letterSpacing: '0.22em', color: '#2d7a3a' }}
            >
              Blazed&nbsp;Outfitters
            </p>
          </div>

          {/* Main headline — each word stacked like the flyer */}
          <div className="mt-auto">
            <div className="flex items-center gap-3 mb-5" aria-hidden="true">
              <div style={{ width: '24px', height: '1px', background: '#2d7a3a' }} />
              <p
                className="text-[10px] uppercase"
                style={{ letterSpacing: '0.35em', color: 'rgba(240,237,232,0.4)', fontFamily: 'var(--font-lp-body)' }}
              >
                {ev.name}
              </p>
            </div>

            <h1
              aria-label={ev.headline}
              className="uppercase leading-[0.87] mb-6 select-none"
              style={{ fontFamily: 'var(--font-lp-heading)', letterSpacing: '-0.01em' }}
            >
              {words.map((word, i) => (
                <span key={i} className="block" style={{ fontSize: 'clamp(3.8rem, 20vw, 8rem)', color: '#f0ede8' }}>
                  {word}
                </span>
              ))}
              {period && (
                <span className="block" style={{ fontSize: 'clamp(3.8rem, 20vw, 8rem)', color: '#2d7a3a', lineHeight: 0.7 }}>
                  .
                </span>
              )}
            </h1>

            <p
              className="text-[15px] leading-relaxed max-w-[300px]"
              style={{ color: 'rgba(240,237,232,0.6)', fontFamily: 'var(--font-lp-body)' }}
            >
              {ev.subline}
            </p>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5">
          <div className="animate-bounce" aria-label="Scroll">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'rgba(240,237,232,0.25)' }}>
              <path d="M12 5v14" /><path d="M5 13l7 7 7-7" />
            </svg>
          </div>
        </div>
      </section>

      {/* ── CODE SECTION ──────────────────────────────────────────────── */}
      <section className="pl-8 pr-6" style={{ background: '#0d0d0d', paddingTop: '60px', paddingBottom: '60px' }}>
        <div className="max-w-xs mx-auto text-center">

          {/* Label */}
          <p
            className="uppercase mb-8"
            style={{ fontFamily: 'var(--font-lp-body)', fontSize: '10px', letterSpacing: '0.3em', color: '#2d7a3a' }}
          >
            Dein Exklusiv-Code
          </p>

          {/* Code box */}
          <div
            className="mb-5"
            style={{ border: '1px solid rgba(240,237,232,0.1)', padding: '32px 20px 24px' }}
          >
            {/* The code itself */}
            <p
              className="mb-6"
              style={{
                fontFamily: 'var(--font-lp-heading)',
                fontSize: 'clamp(2.25rem, 11vw, 3.25rem)',
                letterSpacing: '0.08em',
                color: '#f0ede8',
                lineHeight: 1,
                userSelect: 'all',
              }}
            >
              {ev.code}
            </p>

            <CopyButton code={ev.code} />
          </div>

          <p
            style={{ fontFamily: 'var(--font-lp-body)', fontSize: '13px', color: 'rgba(240,237,232,0.4)', lineHeight: 1.6 }}
          >
            {ev.discount} Rabatt auf alles im Shop — nur für dich.
          </p>
        </div>
      </section>

      {/* ── DIVIDER ───────────────────────────────────────────────────── */}
      <div style={{ height: '1px', background: '#1a1a1a' }} aria-hidden="true" />

      {/* ── CTA SECTION ───────────────────────────────────────────────── */}
      <section className="pl-8 pr-6" style={{ background: '#0a0a0a', paddingTop: '48px', paddingBottom: '48px' }}>
        <div className="max-w-xs mx-auto">
          <Link
            href={ev.shopUrl}
            className="block w-full text-center transition-opacity duration-200 hover:opacity-85 active:opacity-70"
            style={{
              background: '#2d7a3a',
              color: '#f0ede8',
              fontFamily: 'var(--font-lp-heading)',
              fontSize: '1.2rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              padding: '20px 24px',
            }}
          >
            → Jetzt Shoppen
          </Link>

          <a
            href="https://www.blazedoutfitters.com"
            className="block text-center mt-5 transition-opacity hover:opacity-60"
            style={{ fontFamily: 'var(--font-lp-body)', fontSize: '11px', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'rgba(240,237,232,0.25)' }}
          >
            www.blazedoutfitters.com
          </a>
        </div>
      </section>

      {/* ── FOOTER STRIP — mirroring flyer footer ─────────────────────── */}
      <div
        className="pl-8 pr-6 py-4"
        role="contentinfo"
        style={{ background: '#060606', borderTop: '1px solid #181818' }}
      >
        <div
          className="max-w-xs mx-auto flex flex-wrap items-center justify-between gap-y-2"
          style={{ fontFamily: 'var(--font-lp-body)', fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase' }}
        >
          <span style={{ color: '#2a2a2a' }}>🌐 blazedoutfitters.com</span>
          <span style={{ color: '#2a2a2a' }}>📸 {ev.instagramHandle}</span>
          <span style={{ color: '#2d7a3a' }}>{ev.name}</span>
        </div>
      </div>
    </div>
  );
}
