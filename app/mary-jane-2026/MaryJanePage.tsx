'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './mary-jane.module.css';

interface Cd { d: string; h: string; m: string; s: string }

export default function MaryJanePage() {
  const [cd, setCd] = useState<Cd>({ d: '--', h: '--', m: '--', s: '--' });

  /* Countdown to 11 June 2026 10:00 CET */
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

  /* Scroll reveal */
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            setTimeout(() => entry.target.classList.add(styles.visible), i * 80);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className={styles.wrapper}>
      <div className={styles.noise} aria-hidden="true" />

      {/* ── HERO ──────────────────────────────────────────────────── */}
      <section className={styles.hero}>
        <span className={styles.heroBadge}>11. – 14. Juni 2026 · Messe Berlin</span>

        <h1 className={styles.heroCollab}>
          <span className={styles.blazed}>BLAZED</span>
          <span className={styles.x}>×</span>
          <span className={styles.brandaryText}>BRANDARY</span>
        </h1>

        <p className={styles.heroEvent}>
          auf der <em>Mary Jane Berlin 2026</em>
        </p>

        <div className={styles.countdown} aria-label="Countdown bis zur Messe">
          <div className={styles.countdownUnit}>
            <span className={styles.countdownNum}>{cd.d}</span>
            <span className={styles.countdownLabel}>Tage</span>
          </div>
          <span className={styles.countdownSep} aria-hidden="true">:</span>
          <div className={styles.countdownUnit}>
            <span className={styles.countdownNum}>{cd.h}</span>
            <span className={styles.countdownLabel}>Std</span>
          </div>
          <span className={styles.countdownSep} aria-hidden="true">:</span>
          <div className={styles.countdownUnit}>
            <span className={styles.countdownNum}>{cd.m}</span>
            <span className={styles.countdownLabel}>Min</span>
          </div>
          <span className={styles.countdownSep} aria-hidden="true">:</span>
          <div className={styles.countdownUnit}>
            <span className={styles.countdownNum}>{cd.s}</span>
            <span className={styles.countdownLabel}>Sek</span>
          </div>
        </div>

        <div className={styles.heroCtas}>
          <Link href="/shop" className={`${styles.btn} ${styles.btnPrimary}`}>
            Zum Shop
          </Link>
          <a href="#highlights" className={`${styles.btn} ${styles.btnOutline}`}>
            Was erwartet dich
          </a>
        </div>

        <div className={styles.scrollHint} aria-hidden="true">
          <span>Scroll</span>
          <div className={styles.scrollLine} />
        </div>
      </section>

      {/* ── INFO BAR ──────────────────────────────────────────────── */}
      <div className={styles.infoBar}>
        <div className={styles.infoBarInner}>
          {[
            { icon: '📍', value: 'Messe Berlin',  label: 'Eingang Nord' },
            { icon: '📅', value: '11.–14. Juni',  label: '4 Tage' },
            { icon: '🎪', value: '60.000+',        label: 'Besucher' },
            { icon: '🔥', value: '10 Jahre',       label: 'Jubiläum' },
          ].map((item) => (
            <div key={item.label} className={styles.infoItem} data-reveal>
              <span className={styles.infoIcon}>{item.icon}</span>
              <span className={styles.infoValue}>{item.value}</span>
              <span className={styles.infoLabel}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── TWO BRANDS ────────────────────────────────────────────── */}
      <section className={styles.section} id="brands">
        <span className={styles.sectionTag} data-reveal>Zwei Brands. Ein Stand.</span>
        <h2 className={styles.sectionTitle} data-reveal>
          Streetwear trifft<br />Print-Handwerk.
        </h2>
        <div className={styles.brandsGrid}>
          <div className={`${styles.brandCard} ${styles.brandBlazed}`} data-reveal>
            <div className={styles.brandLogoText}>BLAZED OUTFITTERS</div>
            <div className={styles.brandSub}>Stay Blazed. Stay Low.</div>
            <p className={styles.brandDesc}>
              Cannabis Culture Streetwear aus Frankfurt. Heavy Hoodies, oversized Tees und Caps —
              designed für alle, die Haltung zeigen. Auf der Mary Jane zeigen wir die neue Kollektion
              und exklusive Messe-Drops, die es nur vor Ort gibt.
            </p>
            <div className={styles.brandTags}>
              {['Streetwear', 'Hoodies', 'Heavy Tees', 'Caps', 'Limited Drops'].map(t => (
                <span key={t} className={styles.tag}>{t}</span>
              ))}
            </div>
          </div>

          <div className={`${styles.brandCard} ${styles.brandBrandary}`} data-reveal>
            <div className={styles.brandLogoText}>BRANDARY</div>
            <div className={styles.brandSub}>Print Studio Frankfurt</div>
            <p className={styles.brandDesc}>
              Wir drucken Blazed — und wir drucken auch deine Marke. DTF-Druck, Lasergravur,
              Sublimation: alles aus einer Hand, alles aus Frankfurt. Am Stand zeigen wir live,
              was wir können, und nehmen B2B-Anfragen direkt auf.
            </p>
            <div className={styles.brandTags}>
              {['DTF-Druck', 'Lasergravur', 'Sublimation', 'B2B'].map(t => (
                <span key={t} className={styles.tag}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── HIGHLIGHTS ────────────────────────────────────────────── */}
      <section className={styles.section} id="highlights">
        <span className={styles.sectionTag} data-reveal>Am Stand</span>
        <h2 className={styles.sectionTitle} data-reveal>Was dich erwartet.</h2>
        <div className={styles.highlightsGrid}>
          {[
            {
              num: '01',
              title: 'Exklusive Messe-Drops',
              desc: 'Limitierte Pieces, die es nur auf der Mary Jane gibt. Wer zuerst kommt, druckt zuerst. Keine Restocks, keine Online-Releases.',
            },
            {
              num: '02',
              title: 'Gewinnrad & Messe-Deals',
              desc: 'Dreh am Rad — von 10% Rabatt bis zum kostenlosen Hoodie ist alles drin. Plus: exklusive Messe-Gutscheine für den Online-Shop.',
            },
            {
              num: '03',
              title: 'Print-Showcase live',
              desc: 'Sieh live, wie DTF-Druck, Lasergravur und Sublimation funktionieren. Von der Tasse bis zum Hoodie — Brandary zeigt das volle Spektrum.',
            },
            {
              num: '04',
              title: 'Neue Kollektion SS26',
              desc: 'Die komplette Spring/Summer 2026 Linie zum Anfassen, Anprobieren und Mitnehmen. Editorial Lookbook inklusive.',
            },
            {
              num: '05',
              title: 'B2B-Beratung vor Ort',
              desc: 'Du hast eine Brand und brauchst Print-Produktion? Brandary berät direkt am Stand — Wholesale, White-Label, Fullservice.',
            },
            {
              num: '06',
              title: 'Community-Treffpunkt',
              desc: 'Komm vorbei, quatschen, vernetzen, Vibes teilen. Der Stand ist offen für alle — ob Endkunde, Creator oder Marke.',
            },
          ].map((card) => (
            <div key={card.num} className={styles.highlightCard} data-reveal>
              <span className={styles.highlightNum}>{card.num}</span>
              <h3 className={styles.highlightTitle}>{card.title}</h3>
              <p className={styles.highlightDesc}>{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── EXCLUSIVE DROP ────────────────────────────────────────── */}
      <div className={styles.dropSection}>
        <div className={styles.dropInner}>
          <div className={styles.dropVisual} data-reveal>
            <span className={styles.dropLabel}>/// Exclusive</span>
            <span className={styles.dropName}>MARY JANE<br />EDITION 2026</span>
          </div>

          <div className={styles.dropText} data-reveal>
            <span className={styles.sectionTag}>Limited Edition</span>
            <h3>
              Nur auf der Messe.<br />
              <span className={styles.accent}>Nur für dich.</span>
            </h3>
            <p>
              Zur Feier des 10-jährigen Mary-Jane-Jubiläums droppen wir eine exklusive
              Capsule Collection — designed und produziert in Frankfurt, erhältlich nur am Stand.
            </p>
            <ul className={styles.dropFeatures}>
              <li>Heavy Oversize Tee — MJ26 Sondermotiv</li>
              <li>Embroidered Cap — limitiert auf 50 Stück</li>
              <li>Sticker Pack — nur mit Kauf</li>
              <li>Mystery Goodie Bag — die ersten 100 Besucher</li>
            </ul>
            <Link href="/shop" className={`${styles.btn} ${styles.btnPrimary}`}>
              Zum Shop
            </Link>
          </div>
        </div>
      </div>

      {/* ── LOCATION ──────────────────────────────────────────────── */}
      <section className={styles.section} id="location">
        <span className={styles.sectionTag} data-reveal>Find us</span>
        <h2 className={styles.sectionTitle} data-reveal>So findest du uns.</h2>
        <div className={styles.locationGrid}>
          <div className={styles.locationDetails} data-reveal>
            <div className={styles.locItem}>
              <div className={styles.locIcon}>📍</div>
              <div className={styles.locText}>
                <strong>Messe Berlin, Eingang Nord</strong>
                <span>Hammarskjöldplatz, 14055 Berlin</span>
              </div>
            </div>
            <div className={styles.locItem}>
              <div className={styles.locIcon}>🚇</div>
              <div className={styles.locText}>
                <strong>Anfahrt ÖPNV</strong>
                <span>U2 Theodor-Heuss-Platz · S1/S41/S42 Messe Nord/ICC</span>
              </div>
            </div>
            <div className={styles.locItem}>
              <div className={styles.locIcon}>🅿️</div>
              <div className={styles.locText}>
                <strong>Parken</strong>
                <span>Kostenlose Parkplätze P1 und P2 am Eingang Nord (begrenzt)</span>
              </div>
            </div>
            <div className={styles.locItem}>
              <div className={styles.locIcon}>🎟️</div>
              <div className={styles.locText}>
                <strong>Tickets</strong>
                <span>
                  Ab ca. 15 € Tagesticket auf{' '}
                  <a
                    href="https://maryjane-berlin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--mj-accent)', textDecoration: 'underline' }}
                  >
                    maryjane-berlin.com
                  </a>{' '}
                  · Einlass ab 18 Jahren
                </span>
              </div>
            </div>
          </div>

          <div className={styles.locationMap} data-reveal>
            <span className={styles.mapPin}>📌</span>
            <span className={styles.mapPlaceholderText}>Standnummer wird bekannt gegeben</span>
            <a
              href="https://maps.google.com/?q=Messe+Berlin+Eingang+Nord"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.mapLink}
            >
              → Google Maps öffnen
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
