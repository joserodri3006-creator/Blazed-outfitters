'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import styles from './mary-jane.module.css';

interface Cd { d: string; h: string; m: string; s: string }

const ACCENT = '#c8f030';

interface MysteryProduct {
  src: string;
  alt: string;
  slug: string;
  name: string;
  price: string;
  regular_price: string;
}

const FAQ_ITEMS = [
  { q: 'Wann und wo findet die Mary Jane Berlin 2026 statt?', a: 'Die Mary Jane Berlin 2026 findet vom 11. bis 14. Juni 2026 auf der Messe Berlin statt (Halle Nord, Eingang Nord, Hammarskjöldplatz, 14055 Berlin).' },
  { q: 'Wo genau ist der Stand von Blazed Outfitters?', a: 'Ihr findet uns am Stand E36 in der Halle Nord.' },
  { q: 'Was gibt es am Stand?', a: 'Live-Printing-Vorführungen (DTF, Lasergravur, Sublimation), exklusive Messe-Drops der Capsule Collection SS26, ein Gewinnrad mit Rabatten bis hin zu kostenlosen Hoodies, B2B-Beratung für Brands und einen offenen Community-Treffpunkt.' },
  { q: 'Wie bekomme ich den 15 % Rabattcode?', a: 'Trag deine E-Mail-Adresse in das Formular auf dieser Seite ein. Du erhältst deinen Code sofort angezeigt und zusätzlich per E-Mail.' },
  { q: 'Brauche ich ein Ticket für die Mary Jane?', a: 'Ja, für den Eintritt zur Mary Jane Berlin ist ein Ticket nötig (ab ca. 15 € Tagesticket, ab 18 Jahren). Tickets gibt es auf maryjane-berlin.com.' },
  { q: 'Wie komme ich zur Messe Berlin?', a: 'Mit der U2 bis Theodor-Heuss-Platz oder mit S1, S41 oder S42 bis Messe Nord/ICC. Adresse: Hammarskjöldplatz, 14055 Berlin.' },
];

export default function MaryJanePage({ mysteryProducts }: { mysteryProducts?: MysteryProduct[] }) {
  const products = mysteryProducts ?? [];
  const [cd, setCd] = useState<Cd>({ d: '--', h: '--', m: '--', s: '--' });
  const [email, setEmail]   = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [code, setCode]     = useState('');

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    try {
      const res  = await fetch('/api/mary-jane-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json() as { ok?: boolean; code?: string };
      if (res.ok && data.ok) {
        setCode(data.code ?? '');
        setStatus('success');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  useEffect(() => {
    const target = new Date('2026-06-11T10:00:00+02:00').getTime();
    function tick() {
      const diff = target - Date.now();
      if (diff <= 0) { setCd({ d: '00', h: '00', m: '00', s: '00' }); return; }
      setCd({
        d: String(Math.floor(diff / 86400000)).padStart(2, '0'),
        h: String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0'),
        m: String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'),
        s: String(Math.floor((diff % 60000) / 1000)).padStart(2, '0'),
      });
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            setTimeout(() => entry.target.classList.add(styles.visible), i * 75);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div>

      {/* ═══════════════════════════════════════════════════════════════
          01  HERO — dark (bg-ink) mit Berlin-Bild
      ════════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[92vh] flex flex-col justify-center items-center text-center bg-ink overflow-hidden px-6 py-28">

        {/* Berlin hero photo — /public/photos/berlin-hero.jpg */}
        <Image
          src="/photos/berlin-hero.jpg"
          alt="Berlin Skyline"
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-center opacity-30"
        />

        {/* Gradient overlays for depth + readability */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: [
              'linear-gradient(to bottom, rgba(28,25,20,0.55) 0%, rgba(28,25,20,0.2) 40%, rgba(28,25,20,0.7) 100%)',
              'radial-gradient(ellipse 60% 40% at 50% 65%, rgba(200,240,48,0.04) 0%, transparent 70%)',
            ].join(', '),
          }}
          aria-hidden="true"
        />

        {/* Content — sits above both image and overlays */}
        <div className="relative z-10 flex flex-col items-center">
          <span
            className={`font-body text-[10px] tracking-[0.35em] uppercase border px-5 py-2 mb-8 inline-block ${styles.fadeUp1}`}
            style={{ color: ACCENT, borderColor: `${ACCENT}40` }}
          >
            11. – 14. Juni 2026 · Messe Berlin
          </span>

          <h1
            className={`font-heading text-[clamp(3.5rem,10vw,8rem)] leading-[0.9] text-paper mb-6 ${styles.fadeUp2}`}
            style={{ letterSpacing: '-0.02em' }}
          >
            Mary Jane<br />
            Berlin{' '}
            <span style={{ color: ACCENT }}>2026</span>
          </h1>

          <p className={`font-body text-sm text-paper/40 mb-12 tracking-wide ${styles.fadeUp3}`}>
            Stand E36 · Halle Nord
            <span className="mx-2 opacity-30">·</span>
            15 % Rabatt + Gratis-Geschenk
          </p>

          <div className={`${styles.countdown} ${styles.fadeUp4} mb-12`} aria-label="Countdown bis zur Messe">
            {[
              { val: cd.d, label: 'Tage' },
              { val: cd.h, label: 'Std' },
              { val: cd.m, label: 'Min' },
              { val: cd.s, label: 'Sek' },
            ].map((u, i) => (
              <div key={u.label} className="flex items-start">
                {i > 0 && <span className={styles.countdownSep}>:</span>}
                <div className={styles.countdownUnit}>
                  <span className={styles.countdownNum}>{u.val}</span>
                  <span className={styles.countdownLabel}>{u.label}</span>
                </div>
              </div>
            ))}
          </div>

          <div className={`flex flex-wrap gap-3 justify-center ${styles.fadeUp5}`}>
            <Link href="/shop" className={styles.btnGreen}>Zum Shop</Link>
            <a href="#highlights" className={styles.btnGhostLight}>Was erwartet dich</a>
          </div>
        </div>

        <div
          className={`absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 ${styles.fadeUp6}`}
          aria-hidden="true"
        >
          <span className="font-body text-[8px] tracking-[0.3em] uppercase text-paper/25">Scroll</span>
          <div className={styles.scrollLine} />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          02  INFO STRIP — light (bg-paper2)
      ════════════════════════════════════════════════════════════════ */}
      <div className="bg-paper2 border-y border-paper3">
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 divide-x divide-paper3">
          {[
            { icon: '🏷️', value: 'Stand E36',     label: 'Halle Nord' },
            { icon: '📅', value: '11.–14. Juni',  label: '4 Tage' },
            { icon: '📍', value: 'Messe Berlin',  label: 'Eingang Nord' },
            { icon: '🔥', value: '10 Jahre',       label: 'Jubiläum MJ' },
          ].map((item) => (
            <div key={item.label} className={`py-7 px-5 text-center ${styles.reveal}`} data-reveal>
              <span className="text-2xl block mb-2" aria-hidden="true">{item.icon}</span>
              <span className="font-heading text-base text-ink block leading-tight">{item.value}</span>
              <span className="font-body text-[9px] tracking-[0.18em] uppercase text-ink3 mt-1 block">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          03  HIGHLIGHTS — dark (bg-ink) mit animierten Karten
      ════════════════════════════════════════════════════════════════ */}
      <section id="highlights" className="bg-ink py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <span
            className={`font-body text-[10px] tracking-[0.35em] uppercase block mb-4 ${styles.reveal}`}
            style={{ color: ACCENT }}
            data-reveal
          >
            Am Stand
          </span>
          <h2
            className={`font-heading text-[clamp(2rem,4vw,3rem)] text-paper mb-14 leading-tight ${styles.reveal}`}
            data-reveal
          >
            Was dich erwartet.
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[
              { num: '01', title: 'Exklusive Messe-Drops',   desc: 'Limitierte Pieces, die es nur auf der Mary Jane gibt. Keine Restocks, kein Online-Release.' },
              { num: '02', title: 'Gewinnrad & Messe-Deals', desc: 'Dreh am Rad — 10% Rabatt bis zum kostenlosen Hoodie. Plus Gutscheine für den Online-Shop.' },
              { num: '03', title: 'Print-Showcase live',     desc: 'DTF-Druck, Lasergravur, Sublimation live am Stand. Von der Tasse bis zum Hoodie.' },
              { num: '04', title: 'Neue Kollektion SS26',    desc: 'Spring/Summer 2026 zum Anfassen, Anprobieren und direkt Mitnehmen. Lookbook inklusive.' },
              { num: '05', title: 'B2B-Beratung vor Ort',   desc: 'Brand mit Print-Bedarf? Wholesale, White-Label, Fullservice — Beratung direkt am Stand.' },
              { num: '06', title: 'Community-Treffpunkt',   desc: 'Komm vorbei, quatschen, vernetzen. Offen für alle — Endkunden, Creator, Brands.' },
            ].map((card) => (
              <div
                key={card.num}
                className={`bg-ink border border-paper/8 p-8 ${styles.highlightCard} ${styles.reveal}`}
                data-reveal
              >
                <span className={`font-body text-[9px] tracking-[0.2em] block mb-5 ${styles.highlightNum}`} style={{ color: ACCENT }}>
                  {card.num}
                </span>
                <h3 className={`font-heading text-lg text-paper/80 mb-3 leading-snug ${styles.highlightTitle}`}>
                  {card.title}
                  <span className={styles.highlightArrow}>→</span>
                </h3>
                <p className="font-body text-sm text-paper/40 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          04  MESSE-KOLLEKTION — light (bg-paper)
      ════════════════════════════════════════════════════════════════ */}
      <section className="bg-paper py-24 px-6">
        <div className="max-w-5xl mx-auto">

          <div className={`mb-12 ${styles.reveal}`} data-reveal>
            <span
              className="font-body text-[10px] tracking-[0.35em] uppercase block mb-4"
              style={{ color: ACCENT }}
            >
              Limited Edition
            </span>
            <h2 className="font-heading text-[clamp(2rem,4vw,3rem)] text-ink leading-tight mb-4">
              Exklusiv zur Mary Jane.
            </h2>
            <p className="font-body text-sm text-ink3 leading-relaxed max-w-xl">
              Zur Feier des 10-jährigen Jubiläums — eine Capsule Collection, designed und produziert in Frankfurt.
            </p>
          </div>

          {products.length > 0 ? (
            <div className={`grid sm:grid-cols-2 lg:grid-cols-3 gap-6 ${styles.reveal}`} data-reveal>
              {products.map((p) => (
                <Link key={p.slug || p.src} href={p.slug ? `/shop/${p.slug}` : '/shop'} className={styles.productCard}>
                  <div className={styles.productImageWrap}>
                    <div className={styles.productImageInner}>
                      <Image
                        src={p.src}
                        alt={p.alt}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className={styles.productImage}
                      />
                    </div>
                  </div>
                  <div className={styles.productInfo}>
                    <span className="font-heading text-sm text-ink leading-snug">{p.name}</span>
                    <span className="font-body text-sm font-semibold text-ink">
                      {Number(p.regular_price) > Number(p.price) && (
                        <s className="text-ink3 font-normal mr-2">
                          {parseFloat(p.regular_price).toLocaleString('de-DE', { minimumFractionDigits: 2 })} €
                        </s>
                      )}
                      {parseFloat(p.price).toLocaleString('de-DE', { minimumFractionDigits: 2 })} €
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className={`py-16 text-center ${styles.reveal}`} data-reveal>
              <p className="font-body text-sm text-ink3">Produkte werden in Kürze enthüllt.</p>
              <Link href="/shop" className={`inline-block mt-6 ${styles.btnDark}`}>Zum Shop</Link>
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          05  LEADMAGNET — dark (bg-ink)
      ════════════════════════════════════════════════════════════════ */}
      <section className="bg-ink py-24 px-6">
        <div className="max-w-xl mx-auto text-center">
          <span
            className={`font-body text-[10px] tracking-[0.35em] uppercase block mb-4 ${styles.reveal}`}
            style={{ color: ACCENT }}
            data-reveal
          >
            Nur für Besucher
          </span>
          <h2
            className={`font-heading text-[clamp(2rem,4vw,3rem)] text-paper leading-tight mb-5 ${styles.reveal}`}
            data-reveal
          >
            15 % Rabatt &amp;{' '}
            <span style={{ color: ACCENT }}>Gratis-Geschenk</span>
            <br />am Stand E36.
          </h2>
          <p className={`font-body text-sm text-paper/45 leading-relaxed mb-10 ${styles.reveal}`} data-reveal>
            Trag dich jetzt ein — dein persönlicher Code erscheint sofort und kommt auch per E-Mail.
            Dein Geschenk wartet am Stand.
          </p>

          <div className={styles.reveal} data-reveal>
            {status === 'success' ? (
              <div className={styles.codeBox}>
                <p className="font-body text-[9px] tracking-[0.25em] uppercase text-paper/40 mb-3">Dein Code</p>
                <p className={styles.codeValue}>{code}</p>
                <p className="font-body text-xs text-paper/35 mt-4 leading-relaxed">
                  Code gültig im Online-Shop · Gratis-Geschenk am Stand E36 abholen
                  <br />Check deine E-Mails — wir haben dir den Code auch geschickt.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSignup} className={styles.leadForm}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="deine@email.de"
                  required
                  disabled={status === 'loading'}
                  className={styles.leadInput}
                />
                <button type="submit" disabled={status === 'loading'} className={styles.btnGreen}>
                  {status === 'loading' ? '...' : 'Code sichern →'}
                </button>
                {status === 'error' && (
                  <p className="font-body text-xs text-red-400 mt-3 w-full text-center">
                    Etwas ist schiefgelaufen. Bitte erneut versuchen.
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          06  LOCATION — dark (bg-ink)
      ════════════════════════════════════════════════════════════════ */}
      <section id="location" className="bg-ink py-24 px-6">
        <div className="max-w-5xl mx-auto">

          <span
            className={`font-body text-[10px] tracking-[0.35em] uppercase block mb-3 ${styles.reveal}`}
            style={{ color: ACCENT }}
            data-reveal
          >
            Find us
          </span>
          <h2
            className={`font-heading text-[clamp(2rem,4vw,3.5rem)] text-paper mb-2 leading-none ${styles.reveal}`}
            data-reveal
          >
            Stand <span style={{ color: ACCENT }}>E36</span>
          </h2>
          <p className={`font-body text-sm text-paper/40 mb-14 ${styles.reveal}`} data-reveal>
            Messe Berlin · Halle Nord · Eingang Nord
          </p>

          <div className={`grid sm:grid-cols-3 gap-8 ${styles.reveal}`} data-reveal>
            {[
              { icon: '📍', title: 'Adresse',  lines: ['Hammarskjöldplatz', '14055 Berlin'] },
              { icon: '🚇', title: 'ÖPNV',     lines: ['U2 Theodor-Heuss-Platz', 'S1 / S41 / S42 Messe Nord'] },
              { icon: '🎟️', title: 'Tickets',  lines: ['Ab ca. 15 € Tagesticket', 'maryjane-berlin.com · 18+'] },
            ].map(item => (
              <div key={item.title} className="flex gap-4">
                <div
                  className="w-9 h-9 flex items-center justify-center flex-shrink-0 text-base mt-0.5"
                  style={{ background: `${ACCENT}18` }}
                >
                  {item.icon}
                </div>
                <div>
                  <strong className="font-heading text-sm text-paper block mb-1">{item.title}</strong>
                  {item.lines.map(l => (
                    <span key={l} className="font-body text-xs text-paper/45 block leading-relaxed">{l}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className={`mt-12 pt-10 border-t border-paper/8 ${styles.reveal}`} data-reveal>
            <a
              href="https://maps.google.com/?q=Messe+Berlin+Eingang+Nord"
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-xs tracking-[0.2em] uppercase transition-colors"
              style={{ color: ACCENT, borderBottom: `1px solid ${ACCENT}40`, paddingBottom: '2px' }}
            >
              → Google Maps öffnen
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          08  FAQ — light (bg-paper2)
      ════════════════════════════════════════════════════════════════ */}
      <section className="bg-paper2 py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <span
            className={`font-body text-[10px] tracking-[0.35em] uppercase block mb-4 ${styles.reveal}`}
            style={{ color: ACCENT }}
            data-reveal
          >
            FAQ
          </span>
          <h2
            className={`font-heading text-[clamp(2rem,4vw,3rem)] text-ink leading-tight mb-14 ${styles.reveal}`}
            data-reveal
          >
            Häufige Fragen.
          </h2>
          <div className={`${styles.faqList} ${styles.reveal}`} data-reveal>
            {FAQ_ITEMS.map((item) => (
              <details key={item.q} className={styles.faqItem}>
                <summary className={styles.faqQ}>{item.q}</summary>
                <p className={styles.faqA}>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
