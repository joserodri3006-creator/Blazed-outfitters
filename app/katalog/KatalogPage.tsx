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

  // Group selected products into pages of 8 (2 columns × 4 rows)
  const printPages: WooProduct[][] = [];
  for (let i = 0; i < selectedProducts.length; i += 8) {
    printPages.push(selectedProducts.slice(i, i + 8));
  }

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
      <style>{`@media print { @page { size: A4 portrait; margin: 15mm; } * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; } }`}</style>

      {/* ══════════════════════════════════════════════════════
          NORMAL UI
      ══════════════════════════════════════════════════════ */}
      <div className={styles.normalView}>

        {/* Hero header */}
        <header className={styles.hero}>
          <div className={styles.heroInner}>
            <p className={styles.heroBrand}>Blazed Outfitters</p>
            <h1 className={styles.heroTitle}>Produktkatalog</h1>
            <p className={styles.heroSub}>
              B2B Großhandel &nbsp;·&nbsp; {products.length} Produkte verfügbar
            </p>
          </div>
          <div className={styles.heroAccent} />
        </header>

        {/* Sticky filter bar */}
        <div className={styles.stickyBar}>
          <div className={styles.stickyInner}>
            <nav className={styles.filterNav}>
              <button
                onClick={() => setCategoryFilter('all')}
                className={`${styles.filterTab} ${categoryFilter === 'all' ? styles.filterTabActive : ''}`}
              >
                Alle
              </button>
              {categories.map(c => (
                <button
                  key={c.slug}
                  onClick={() => setCategoryFilter(c.slug)}
                  className={`${styles.filterTab} ${categoryFilter === c.slug ? styles.filterTabActive : ''}`}
                >
                  {c.name}
                </button>
              ))}
            </nav>

            <div className={styles.barRight}>
              <div className={styles.searchWrap}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={styles.searchIcon}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                <input
                  type="search"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Produkt suchen …"
                  className={styles.searchInput}
                />
              </div>
              <button
                onClick={() => setShowCoverEdit(v => !v)}
                title="Firmenname für Deckblatt"
                className={`${styles.coverToggle} ${showCoverEdit ? styles.coverToggleActive : ''}`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
            </div>
          </div>

          {showCoverEdit && (
            <div className={styles.coverPanel}>
              <div className={styles.coverPanelInner}>
                <label className={styles.coverLabel}>Firmenname (erscheint auf dem Deckblatt)</label>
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
        </div>

        {/* Product grid */}
        <div className={styles.gridWrapper}>
          {displayed.length === 0 ? (
            <div className={styles.emptyState}>
              <p className={styles.emptyIcon}>—</p>
              <p className={styles.emptyMsg}>Keine Produkte gefunden.</p>
            </div>
          ) : (
            <>
              <p className={styles.gridMeta}>
                {displayed.length} Produkte
                {selected.size > 0 && <span className={styles.gridMetaSelected}> · {selected.size} ausgewählt</span>}
                {selected.size === 0 && <span> · Klicken zum Auswählen</span>}
              </p>
              <div className={styles.productGrid}>
                {displayed.map(p => {
                  const isSelected = selected.has(p.slug);
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => toggle(p.slug)}
                      className={`${styles.productCard} ${isSelected ? styles.productCardSelected : ''}`}
                    >
                      <div className={`${styles.selBadge} ${isSelected ? styles.selBadgeOn : ''}`}>
                        <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                          <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                      <div className={styles.cardImgWrap}>
                        {p.images[0] ? (
                          <Image
                            src={p.images[0].src}
                            alt={p.images[0].alt || p.name}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                            className={styles.cardImg}
                          />
                        ) : (
                          <span className={styles.cardNoImg}>–</span>
                        )}
                        {isSelected && <div className={styles.cardOverlay} />}
                      </div>
                      <div className={styles.cardInfo}>
                        <p className={styles.cardName}>{p.name}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Floating action bar */}
        {selected.size > 0 && (
          <div className={styles.floatingBar}>
            <span className={styles.floatingCount}>
              <strong>{selected.size}</strong>
              <span>{selected.size === 1 ? ' Produkt' : ' Produkte'} ausgewählt</span>
            </span>
            <div className={styles.floatingActions}>
              <button onClick={clearAll} className={styles.btnClear}>Leeren</button>
              <button onClick={() => window.print()} className={styles.btnPrint}>Drucken</button>
              <button onClick={handleAnfrage} className={styles.btnAnfrage}>Anfrage senden →</button>
            </div>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════
          PRINT CATALOG — shown only in print
      ══════════════════════════════════════════════════════ */}
      <div className={styles.printCatalog}>

        {/* ── Cover page ── */}
        <div className={styles.printCover}>
          <div className={styles.printCoverTop}>
            <p className={styles.printCoverBrand}>BLAZED OUTFITTERS</p>
            <p className={styles.printCoverTagline}>Frankfurt am Main</p>
          </div>

          <div className={styles.printCoverCenter}>
            <h1 className={styles.printCoverTitle}>
              Produkt<br />katalog
            </h1>
            <div className={styles.printCoverAccent} />
            <p className={styles.printCoverSlogan}>Stay Blazed.</p>
          </div>

          <div className={styles.printCoverBottom}>
            {companyName && (
              <div className={styles.printCoverFor}>
                <span className={styles.printCoverForLabel}>Erstellt für</span>
                <span className={styles.printCoverCompany}>{companyName}</span>
              </div>
            )}
            <div className={styles.printCoverMeta}>
              <span>{today}</span>
              <span className={styles.printCoverDot}>·</span>
              <span>{selectedProducts.length} {selectedProducts.length === 1 ? 'Produkt' : 'Produkte'}</span>
              <span className={styles.printCoverDot}>·</span>
              <span>Preis auf Anfrage</span>
            </div>
            <div className={styles.printCoverRule} />
            <p className={styles.printCoverContact}>
              blazedoutfitters.com &nbsp;·&nbsp; info@blazedoutfitters.com
            </p>
          </div>
        </div>

        {/* ── Product pages (2 per page) ── */}
        {printPages.map((pair, pageIdx) => (
          <div key={pageIdx} className={styles.printPage}>
            <div className={styles.printPageHeader}>
              <span className={styles.printPageBrand}>BLAZED OUTFITTERS</span>
              <span className={styles.printPageTitle}>Produktkatalog</span>
              <span className={styles.printPageNum}>
                {pageIdx + 2} / {printPages.length + 1}
              </span>
            </div>

            <div className={styles.printCards}>
              {pair.map(p => (
                <div key={p.slug} className={styles.printCard}>
                  <div className={styles.printImgWrap}>
                    {p.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.images[0].src}
                        alt={p.images[0].alt || p.name}
                        className={styles.printImg}
                      />
                    ) : (
                      <div className={styles.printNoImg}>–</div>
                    )}
                  </div>
                  <div className={styles.printCardInfo}>
                    <div className={styles.printCardText}>
                      <p className={styles.printName}>{p.name}</p>
                      <p className={styles.printRef}>REF · {p.slug}</p>
                      <p className={styles.printPrice}>Preis auf Anfrage</p>
                    </div>
                    <div className={styles.printQr}>
                      <QRCodeSVG
                        value={`${SHOP_URL}/shop/${p.slug}`}
                        size={42}
                        level="M"
                        bgColor="transparent"
                        fgColor="#1C1914"
                      />
                    </div>
                  </div>
                </div>
              ))}
              {/* Fill empty slot if odd number of products on last page */}
              {pair.length === 1 && <div className={styles.printCardEmpty} />}
            </div>
          </div>
        ))}

      </div>
    </div>
  );
}
