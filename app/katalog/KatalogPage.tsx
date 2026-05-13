'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { QRCodeSVG } from 'qrcode.react';
import styles from './katalog.module.css';
import type { WooProduct } from '@/lib/woocommerce';

const SHOP_URL = 'https://blazedoutfitters.com';
const LS_SELECTION = 'katalog_selection';
const LS_COMPANY   = 'katalog_company';

interface Category { slug: string; name: string }

export default function KatalogPage({
  products,
  categories,
}: {
  products:   WooProduct[];
  categories: Category[];
}) {
  const [selected,      setSelected]      = useState<Set<string>>(new Set());
  const [categoryFilter,setCategoryFilter] = useState('all');
  const [search,        setSearch]        = useState('');
  const [companyName,   setCompanyName]   = useState('');
  const [showCoverEdit, setShowCoverEdit] = useState(false);

  // Restore from localStorage + URL on mount
  useEffect(() => {
    const params   = new URLSearchParams(window.location.search);
    const urlSlugs = params.get('p')?.split(',').filter(Boolean) ?? [];
    const stored   = localStorage.getItem(LS_SELECTION);
    const initial  = urlSlugs.length > 0 ? urlSlugs : (stored ? (JSON.parse(stored) as string[]) : []);
    setSelected(new Set(initial));
    setCompanyName(localStorage.getItem(LS_COMPANY) ?? '');
  }, []);

  const persistSelection = useCallback((next: Set<string>) => {
    const slugs = Array.from(next);
    localStorage.setItem(LS_SELECTION, JSON.stringify(slugs));
    const url = new URL(window.location.href);
    slugs.length > 0 ? url.searchParams.set('p', slugs.join(',')) : url.searchParams.delete('p');
    window.history.replaceState(null, '', url.toString());
  }, []);

  function toggle(slug: string) {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(slug) ? next.delete(slug) : next.add(slug);
      persistSelection(next);
      return next;
    });
  }

  function clearAll() {
    setSelected(new Set());
    persistSelection(new Set());
  }

  function handleCompany(value: string) {
    setCompanyName(value);
    localStorage.setItem(LS_COMPANY, value);
  }

  const displayed = products.filter(p => {
    const cat = categoryFilter === 'all' || p.categories.some(c => c.slug === categoryFilter);
    const q   = !search || p.name.toLowerCase().includes(search.toLowerCase());
    return cat && q;
  });

  const selectedProducts = products.filter(p => selected.has(p.slug));

  const today = new Date().toLocaleDateString('de-DE', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });

  function handleAnfrage() {
    const params = new URLSearchParams({ interesse: 'wholesale' });
    if (selected.size > 0) params.set('katalog', Array.from(selected).join(','));
    if (companyName)        params.set('company', companyName);
    window.location.href = `/zusammenarbeit?${params.toString()}#anfrage`;
  }

  return (
    <div>
      <style>{`@media print { @page { size: A4 portrait; margin: 15mm; } }`}</style>

      {/* ══════════════════════════════════════════════════════
          NORMAL UI  (hidden in print)
      ══════════════════════════════════════════════════════ */}
      <div className={styles.normalView}>

        {/* Sticky bar */}
        <div className={styles.stickyBar}>
          <div className={styles.stickyInner}>

            {/* Filters */}
            <div className={styles.filters}>
              <button
                onClick={() => setCategoryFilter('all')}
                className={`${styles.filterBtn} ${categoryFilter === 'all' ? styles.filterActive : ''}`}
              >
                Alle
              </button>
              {categories.map(c => (
                <button
                  key={c.slug}
                  onClick={() => setCategoryFilter(c.slug)}
                  className={`${styles.filterBtn} ${categoryFilter === c.slug ? styles.filterActive : ''}`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            {/* Search */}
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Suchen …"
              className={styles.searchInput}
            />

            {/* Actions */}
            <div className={styles.actions}>
              {selected.size > 0 && (
                <>
                  <span className={styles.selectedBadge}>{selected.size} ausgewählt</span>
                  <button onClick={clearAll} className={styles.btnClear} title="Auswahl leeren">✕</button>
                </>
              )}
              <button
                onClick={() => setShowCoverEdit(v => !v)}
                className={`${styles.btnSecondary} ${showCoverEdit ? styles.btnSecondaryActive : ''}`}
              >
                ✎ Deckblatt
              </button>
              <button
                onClick={() => window.print()}
                disabled={selected.size === 0}
                className={styles.btnPrint}
              >
                Katalog drucken
              </button>
              <button
                onClick={handleAnfrage}
                disabled={selected.size === 0}
                className={styles.btnAnfrage}
              >
                Anfrage senden →
              </button>
            </div>
          </div>
        </div>

        {/* Cover editor */}
        {showCoverEdit && (
          <div className={styles.coverPanel}>
            <div className={styles.coverPanelInner}>
              <label className={styles.coverLabel}>Firmenname (erscheint auf Deckblatt)</label>
              <input
                type="text"
                value={companyName}
                onChange={e => handleCompany(e.target.value)}
                placeholder="z.B. Cannabis Social Club Berlin e.V."
                className={styles.coverInput}
              />
            </div>
          </div>
        )}

        {/* Product grid */}
        <div className={styles.gridWrapper}>
          {displayed.length === 0 ? (
            <p className={styles.emptyMsg}>Keine Produkte gefunden.</p>
          ) : (
            <>
              <p className={styles.gridMeta}>
                {displayed.length} Produkte · Klicken zum Auswählen
              </p>
              <div className={styles.productGrid}>
                {displayed.map(p => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => toggle(p.slug)}
                    className={`${styles.productCard} ${selected.has(p.slug) ? styles.productCardSelected : ''}`}
                  >
                    <div className={`${styles.checkbox} ${selected.has(p.slug) ? styles.checkboxOn : ''}`}>
                      {selected.has(p.slug) ? '✓' : ''}
                    </div>
                    <div className={styles.cardImgWrap}>
                      {p.images[0] ? (
                        <Image
                          src={p.images[0].src}
                          alt={p.images[0].alt || p.name}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                          className={styles.cardImg}
                        />
                      ) : (
                        <span className={styles.cardNoImg}>–</span>
                      )}
                    </div>
                    <div className={styles.cardInfo}>
                      <p className={styles.cardName}>{p.name}</p>
                      <p className={styles.cardRef}>{p.slug}</p>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          PRINT CATALOG  (hidden normally, visible in print)
      ══════════════════════════════════════════════════════ */}
      <div className={styles.printCatalog}>

        {/* Cover page */}
        <div className={styles.printCover}>
          <p className={styles.printCoverBrand}>BLAZED OUTFITTERS</p>
          <h1 className={styles.printCoverTitle}>Produkt&shy;katalog</h1>
          {companyName && <p className={styles.printCoverCompany}>{companyName}</p>}
          <p className={styles.printCoverDate}>{today}</p>
          <p className={styles.printCoverInfo}>
            {selectedProducts.length} {selectedProducts.length === 1 ? 'Produkt' : 'Produkte'} ausgewählt
          </p>
          <div className={styles.printCoverAccent} />
          <p className={styles.printCoverContact}>
            blazedoutfitters.com · info@blazedoutfitters.com · Frankfurt am Main
          </p>
        </div>

        {/* Product grid */}
        <div className={styles.printGrid}>
          {selectedProducts.map(p => (
            <div key={p.slug} className={styles.printCard}>
              <div className={styles.printImgWrap}>
                {p.images[0] && (
                  // Use plain <img> for print — Next Image doesn't render well in @media print
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.images[0].src}
                    alt={p.images[0].alt || p.name}
                    className={styles.printImg}
                  />
                )}
              </div>
              <div className={styles.printCardBody}>
                <div className={styles.printCardText}>
                  <p className={styles.printName}>{p.name}</p>
                  <p className={styles.printRef}>REF: {p.slug}</p>
                  <p className={styles.printPrice}>Preis auf Anfrage</p>
                  {p.attributes.length > 0 && (
                    <p className={styles.printAttrs}>
                      {p.attributes.map(a => `${a.name}: ${a.options.slice(0, 5).join(', ')}`).join(' · ')}
                    </p>
                  )}
                </div>
                <div className={styles.printQr}>
                  <QRCodeSVG
                    value={`${SHOP_URL}/shop/${p.slug}`}
                    size={52}
                    level="M"
                    bgColor="transparent"
                    fgColor="#1C1914"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className={styles.printFooter}>
          <span>blazedoutfitters.com</span>
          <span>info@blazedoutfitters.com</span>
          <span>Frankfurt am Main</span>
        </div>
      </div>

    </div>
  );
}
