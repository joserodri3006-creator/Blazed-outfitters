'use client';

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import type { WooProductDetail, WooVariation } from "@/lib/woocommerce";
import { useCart } from "@/context/CartContext";
import { colorToHex, isLightColor } from "@/lib/colors";
import { trackViewItem, trackAddToCart } from "@/lib/analytics";
import { productContent } from "@/lib/productContent";
import { isBlackWeekActive } from "@/lib/campaigns";

/* ── helpers ──────────────────────────────────────────────────────────── */

function findVariation(
  variations: WooVariation[],
  size: string | null,
  color: string | null
): WooVariation | null {
  if (!variations.length) return null;
  return (
    variations.find((v) => {
      const sizeMatch =
        !size ||
        v.attributes.some((a) => /size|größe|grosse/i.test(a.name) && a.option === size);
      const colorMatch =
        !color ||
        v.attributes.some((a) => /color|farbe/i.test(a.name) && a.option === color);
      return sizeMatch && colorMatch;
    }) ?? null
  );
}

const DEFAULT_ACCORDION_BODIES = {
  details:  "Hochwertige Streetwear aus nachhaltigen Materialien. Jedes Stück trägt die Blazed Signature auf der Innenseite. Veredelt in Deutschland.",
  material: "100% Bio-Baumwolle · GOTS-zertifiziert · Wasserbasierte Tinte · Vorgewaschen für weichen Griff · Oeko-Tex® Standard 100",
  care:     "Bei 30 °C auf links waschen · Nicht im Trockner trocknen · Druck nicht direkt bügeln · Schonend schleudern · Nicht chemisch reinigen",
  shipping: "Kostenloser Versand in Deutschland · Lieferzeit: 4–7 Werktage · 30 Tage Rückgaberecht · Rücksendekosten trägt der Käufer",
};

const SIZE_GUIDE = [
  { size: "XS",  brust: "84–88",   taille: "68–72",  laenge: "65" },
  { size: "S",   brust: "88–92",   taille: "72–76",  laenge: "67" },
  { size: "M",   brust: "92–96",   taille: "76–80",  laenge: "69" },
  { size: "L",   brust: "96–100",  taille: "80–84",  laenge: "71" },
  { size: "XL",  brust: "100–104", taille: "84–88",  laenge: "73" },
  { size: "XXL", brust: "104–108", taille: "88–92",  laenge: "75" },
];

const TRUST_BADGES = [
  { icon: "🚚", label: "Kostenloser Versand in Deutschland" },
  { icon: "📦", label: "Lieferzeit: 4–7 Werktage" },
  { icon: "↩",  label: "30 Tage Rückgabe" },
  { icon: "🔒", label: "Sichere Zahlung" },
];

const DEFAULT_WHY_BULLETS = [
  "Design mit eigener Story",
  "Alltagstauglicher Streetwear-Fit",
  "Hochwertiges Material mit angenehmem Tragegefühl",
  "Moderne Cannabis Culture ohne Klischees",
];

function getFitHint(product: WooProductDetail): string | null {
  const all = [
    ...product.tags.map((t) => t.slug.toLowerCase()),
    ...product.categories.map((c) => c.name.toLowerCase()),
    product.name.toLowerCase(),
  ].join(" ");
  if (all.includes("oversized"))
    return "Fit: Oversized. Das Produkt fällt bewusst weiter aus.";
  if (all.includes("hoodie"))
    return "Fit: Bequemer Streetwear-Fit. Ideal für Layering und entspannte Alltagslooks.";
  if (all.includes("pullover") || all.includes("sweatshirt"))
    return "Fit: Klassischer Streetwear-Fit. Für einen lockereren Look eine Größe größer wählen.";
  if (all.includes("t-shirt") || all.includes("shirt"))
    return "Fit: Regular Fit. Für einen lockeren Streetwear-Look eine Größe größer wählen.";
  return null;
}

/* ── component ───────────────────────────────────────────────────────── */

export default function ProductDetail({ product }: { product: WooProductDetail }) {
  const router = useRouter();
  const { addToCart } = useCart();

  const content = productContent[product.slug];
  const whyBullets = content?.whyThisPiece ?? DEFAULT_WHY_BULLETS;
  const accordions = [
    { id: "details",  title: "Details & Design",   body: content?.designStory      || DEFAULT_ACCORDION_BODIES.details },
    { id: "material", title: "Material & Passform", body: content?.materialFit      || DEFAULT_ACCORDION_BODIES.material },
    { id: "care",     title: "Pflegehinweise",      body: content?.careInstructions || DEFAULT_ACCORDION_BODIES.care },
    { id: "shipping", title: "Versand & Rückgabe",  body: DEFAULT_ACCORDION_BODIES.shipping },
  ];
  const [activeImg, setActiveImg]         = useState(0);
  const [imgFading, setImgFading]         = useState(false);
  const [selectedSize, setSelectedSize]   = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [stickyVisible, setStickyVisible] = useState(false);
  const [added, setAdded]                 = useState(false);
  const [sizeError, setSizeError]         = useState(false);
  const ctaRef = useRef<HTMLButtonElement>(null);

  /* A product is variable when the API says so (variations ID list).
     variationData may be empty if the fetch failed — still treat as variable
     so we don't accidentally fall back to flat attribute options for a variable product. */
  const isVariable = product.variations.length > 0;
  const hasVariationData = product.variationData.length > 0;

  /* Derive color + size options:
     - Variable with loaded data → extract from variationData
     - Variable without data     → fall back to attributes (API failed)
     - Simple                    → always use attributes */
  const colorOptions: string[] = (isVariable && hasVariationData)
    ? [...new Set(
        product.variationData.flatMap((v) =>
          v.attributes
            .filter((a) => /color|farbe/i.test(a.name))
            .map((a) => a.option)
        )
      )]
    : product.attributes.find((a) => /^(farbe|pa_farbe|color|colour)$/i.test(a.name))?.options ?? [];

  const sizeOptions: string[] = (isVariable && hasVariationData)
    ? [...new Set(
        product.variationData.flatMap((v) =>
          v.attributes
            .filter((a) => /size|größe|grosse/i.test(a.name))
            .map((a) => a.option)
        )
      )]
    : product.attributes.find((a) => /size|größe|grosse/i.test(a.name))?.options ?? [];

  /* Find the variation that matches current selection.
     Only attempt this when we actually have variation data loaded. */
  const matchedVariation = (isVariable && hasVariationData && (selectedSize || selectedColor))
    ? findVariation(product.variationData, selectedSize, selectedColor ?? colorOptions[0] ?? null)
    : null;

  const inStock = isVariable && hasVariationData
    ? (matchedVariation
        ? matchedVariation.stock_status === "instock"
        : product.variationData.some((variation) => variation.stock_status === "instock"))
    : product.stock_status === "instock";

  const effectivePrice       = matchedVariation?.price       || product.price;
  const effectiveRegular     = matchedVariation?.regular_price || product.regular_price;
  // In Supabase: price = Normalpreis, sale_price = Aktionspreis
  // regular_price existiert nicht — effectiveRegular faellt auf price zurueck
  const effectiveSale        = matchedVariation?.sale_price   || product.sale_price;
  const effectiveRegularFallback = matchedVariation?.regular_price || product.regular_price || product.price;
  const isOnSale = !!(
    effectiveSale &&
    effectiveRegularFallback &&
    parseFloat(effectiveSale) < parseFloat(effectiveRegularFallback)
  );
  const isEarlyOffer = isBlackWeekActive() && product.tags.some((t) => /frühangebot|fruehangebot|blackweek/i.test(t.slug));

  const images = product.images.length > 0 ? product.images : [{ src: "", alt: product.name }];

  const displayPrice    = isOnSale ? effectiveSale : effectivePrice;
  const displayPriceFmt = displayPrice ? `€${displayPrice}` : "";

  /* track view on mount */
  useEffect(() => {
    trackViewItem({
      id: product.id,
      name: product.name,
      price: product.price || product.regular_price,
      category: product.categories[0]?.name,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* sticky CTA via IntersectionObserver */
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setStickyVisible(!entry.isIntersecting),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function handleAddToCart() {
    if (!inStock) return;
    if (sizeOptions.length > 0 && !selectedSize) {
      setSizeError(true);
      setTimeout(() => setSizeError(false), 2000);
      return;
    }
    const price = isOnSale ? effectiveSale : effectivePrice;
    const image = matchedVariation?.image?.src || product.images[0]?.src || "";
    addToCart({
      id: product.id,
      name: product.name,
      price: price || "0",
      image,
      size: selectedSize ?? "",
      color: selectedColor ?? colorOptions[0] ?? "",
      quantity: 1,
      slug: product.slug,
      variation_id: matchedVariation?.id,
      source: product.source,
      isSaleProduct: isOnSale, // 3-fuer-2 gilt fuer Sale-Produkte
    });
    trackAddToCart({
      id: product.id,
      name: product.name,
      price: price || "0",
      quantity: 1,
      category: product.categories[0]?.name,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  function switchImage(idx: number) {
    if (idx === activeImg) return;
    setImgFading(true);
    setTimeout(() => {
      setActiveImg(idx);
      setImgFading(false);
    }, 180);
  }

  /* ── render ─────────────────────────────────────────────────────────── */
  return (
    <>
      <main className="flex-1 bg-paper">

        {/* Social proof banner */}
        <div className="bg-paper2 border-b border-paper3 py-2.5 px-6">
          <div className="max-w-7xl mx-auto flex items-center gap-2.5">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sage opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-sage" />
            </span>
            <p className="font-body text-[11px] text-ink3">
              🔥 12 Personen haben das heute angesehen
            </p>
          </div>
        </div>

        {/* Back button */}
        <div className="max-w-7xl mx-auto px-6 pt-6 pb-0">
          <button
            onClick={() => router.back()}
            className="font-body text-[10px] tracking-[0.2em] uppercase text-ink3 hover:text-ink transition-colors"
          >
            ← Zurück
          </button>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="grid lg:grid-cols-[55fr_45fr] gap-10 lg:gap-16 items-start">

            {/* ── IMAGE GALLERY (left 55%) ─────────────────────────── */}
            <div>
              {/* Main image */}
              <div
                className="relative aspect-[4/5] group overflow-hidden"
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "12px",
                  boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
                }}
              >
                {/* Padded inner frame — image stays centered with breathing room */}
                <div className="absolute inset-6 flex items-center justify-center overflow-hidden">
                  {images[activeImg]?.src ? (
                    <Image
                      key={activeImg}
                      src={images[activeImg].src}
                      alt={images[activeImg].alt || product.name}
                      fill
                      unoptimized
                      sizes="(min-width: 1024px) 55vw, 100vw"
                      className={[
                        "object-contain transition-all duration-700",
                        "group-hover:scale-110",
                        imgFading ? "opacity-0" : "opacity-100",
                      ].join(" ")}
                      priority
                    />
                  ) : (
                    <div className="w-full h-full" />
                  )}
                </div>

                {isOnSale && (
                  <span className="absolute top-4 left-4 font-body text-[9px] tracking-widest uppercase px-3 py-1 bg-sage text-paper z-10">
                    Sale
                  </span>
                )}
                {!inStock && (
                  <div className="absolute inset-0 bg-paper/70 flex items-center justify-center z-10">
                    <span className="font-body text-xs tracking-[0.3em] uppercase text-ink3 border border-ink3 px-5 py-2">
                      Ausverkauft
                    </span>
                  </div>
                )}
              </div>

              {/* Thumbnail strip */}
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-2 mt-2">
                  {images.slice(0, 4).map((img, i) => (
                    <button
                      key={i}
                      onClick={() => switchImage(i)}
                      className={[
                        "relative aspect-square bg-white overflow-hidden transition-all duration-200",
                        activeImg === i
                          ? "ring-1 ring-ink ring-offset-1"
                          : "opacity-50 hover:opacity-100",
                      ].join(" ")}
                    >
                      {img.src && (
                        <Image
                          src={img.src}
                          alt={img.alt || `Look ${i + 1}`}
                          fill
                          unoptimized
                          sizes="15vw"
                          className="object-contain p-1"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ── PRODUCT INFO (right 45%) ──────────────────────────── */}
            <div className="lg:sticky lg:top-24">

              {/* Category */}
              {product.categories[0] && (
                <p
                  className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-3"
                  style={{ animation: "fadeInRight 0.5s ease 0.05s both" }}
                >
                  {product.categories[0].name}
                </p>
              )}

              {/* Product name */}
              <h1
                className="font-heading text-[clamp(2rem,3.5vw,3rem)] leading-tight text-ink mb-3"
                style={{ animation: "fadeInRight 0.5s ease 0.1s both" }}
              >
                {product.name}
              </h1>

              {/* Star rating */}
              <div
                className="flex items-center gap-2 mb-5"
                style={{ animation: "fadeInRight 0.5s ease 0.15s both" }}
              >
                <div className="flex gap-0.5" aria-label="4.8 von 5 Sternen">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <svg
                      key={i}
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill={i <= 4 ? "#4A6B52" : "none"}
                      stroke="#4A6B52"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  ))}
                </div>
                <span className="font-body text-xs text-ink3">4.8 · 24 Bewertungen</span>
              </div>

              {/* Price */}
              <div
                className="flex items-baseline gap-3 mb-5"
                style={{ animation: "fadeInRight 0.5s ease 0.2s both" }}
              >
                {isOnSale ? (
                  <>
                    <span className="font-heading text-4xl text-sage">€{effectiveSale}</span>
                    <span className="font-body text-lg text-ink3 line-through">€{effectiveRegular}</span>
                    <span className="font-body text-[9px] tracking-widest uppercase px-2 py-0.5 bg-sage/10 text-sage">
                      {isEarlyOffer ? "Black Week" : "Rabatt"}
                    </span>
                  </>
                ) : (
                  <span className="font-heading text-4xl text-ink">
                    {effectivePrice ? `€${effectivePrice}` : ""}
                  </span>
                )}
              </div>

              {/* Stock badge */}
              <div
                className="mb-5"
                style={{ animation: "fadeInRight 0.5s ease 0.22s both" }}
              >
                {inStock ? (
                  <span className="inline-flex items-center gap-1.5 font-body text-[10px] tracking-widest uppercase text-sage">
                    <span className="w-1.5 h-1.5 rounded-full bg-sage" aria-hidden="true" />
                    Auf Lager
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-body text-[10px] tracking-widest uppercase text-ink3">
                    <span className="w-1.5 h-1.5 rounded-full bg-ink3" aria-hidden="true" />
                    Ausverkauft
                  </span>
                )}
              </div>

              {/* Short description */}
              {product.short_description && (
                <div
                  className="font-body text-sm text-ink3 leading-relaxed mb-6 [&>p]:mb-1 line-clamp-3"
                  style={{ animation: "fadeInRight 0.5s ease 0.25s both" }}
                  dangerouslySetInnerHTML={{ __html: product.short_description }}
                />
              )}

              {/* Color variants */}
              {colorOptions.length > 0 && (
                <div
                  className="mb-6"
                  style={{ animation: "fadeInRight 0.5s ease 0.3s both" }}
                >
                  <p className="font-body text-[10px] tracking-[0.25em] uppercase text-ink3 mb-3">
                    Farbe: <span className="text-ink">{selectedColor ?? colorOptions[0]}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {colorOptions.map((color) => {
                      const hex = colorToHex(color);
                      const active = (selectedColor ?? colorOptions[0]) === color;
                      return (
                        <button
                          key={color}
                          onClick={() => setSelectedColor(color)}
                          title={color}
                          aria-label={color}
                          className={[
                            "w-8 h-8 rounded-full border-2 transition-all duration-200 hover:scale-110",
                            active
                              ? "ring-2 ring-offset-2 ring-ink border-paper"
                              : "border-paper3 hover:border-ink3",
                          ].join(" ")}
                          style={{
                            backgroundColor: hex,
                            boxShadow: isLightColor(color) ? "inset 0 0 0 1px #D5CCC0" : undefined,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size selector */}
              {sizeOptions.length > 0 && (
                <div
                  className="mb-6"
                  style={{ animation: "fadeInRight 0.5s ease 0.35s both" }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-body text-[10px] tracking-[0.25em] uppercase text-ink3">Größe</p>
                    <button
                      onClick={() => setSizeGuideOpen(true)}
                      className="font-body text-[10px] tracking-widest uppercase text-ink3 underline underline-offset-2 hover:text-ink transition-colors"
                    >
                      Größentabelle
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {sizeOptions.map((size) => {
                      const active = selectedSize === size;
                      /* Check if this size is available in any variation for current color */
                      const available = !(isVariable && hasVariationData) || product.variationData.some((v) => {
                        const sizeMatch = v.attributes.some((a) => /size|größe|grosse/i.test(a.name) && a.option === size);
                        const colorMatch = !selectedColor || v.attributes.some((a) => /color|farbe/i.test(a.name) && a.option === selectedColor);
                        return sizeMatch && colorMatch && v.stock_status === "instock";
                      });
                      return (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(active ? null : size)}
                          disabled={!available}
                          className={[
                            "relative font-body text-xs tracking-widest uppercase",
                            "min-w-[3rem] h-11 px-3 border transition-all duration-150",
                            "hover:scale-105 active:scale-95",
                            active
                              ? "border-ink bg-ink text-paper"
                              : available
                              ? "border-paper3 text-ink hover:border-ink"
                              : "border-paper3 text-ink3 opacity-40 cursor-not-allowed line-through",
                          ].join(" ")}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Fit hint */}
              {getFitHint(product) && (
                <p className="font-body text-[11px] text-ink3 italic mt-2 mb-4">
                  {getFitHint(product)}
                </p>
              )}

              {/* Size error */}
              {sizeError && (
                <p className="font-body text-[10px] tracking-widest uppercase text-red-500 mb-2">
                  Bitte wähle zuerst eine Größe
                </p>
              )}

              {/* CTA buttons */}
              <div
                className="space-y-3"
                style={{ animation: "fadeInRight 0.5s ease 0.4s both" }}
              >
                <button
                  ref={ctaRef}
                  onClick={handleAddToCart}
                  disabled={!inStock}
                  className={[
                    "flex items-center justify-center gap-2 w-full h-14",
                    "font-body text-xs tracking-[0.25em] uppercase",
                    "transition-all duration-200 active:scale-[0.98]",
                    added
                      ? "bg-sage text-paper"
                      : inStock
                      ? "bg-ink text-paper hover:bg-sage hover:-translate-y-0.5 shadow-sm hover:shadow-md"
                      : "bg-paper3 text-ink3 cursor-not-allowed",
                  ].join(" ")}
                >
                  {added ? (
                    <>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
                      Zum Warenkorb hinzugefügt
                    </>
                  ) : inStock ? (
                    "In den Warenkorb"
                  ) : (
                    "Ausverkauft"
                  )}
                </button>

              </div>

              {/* "Warum dieses Piece?" */}
              <div
                className="mt-8 p-5 bg-paper2 border border-paper3"
                style={{ animation: "fadeInRight 0.5s ease 0.42s both" }}
              >
                <p className="font-body text-[9px] tracking-[0.3em] uppercase text-tan mb-3">
                  Warum dieses Piece?
                </p>
                <ul className="space-y-2">
                  {whyBullets.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 font-body text-sm text-ink3 leading-relaxed">
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-sage shrink-0" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Trust badges */}
              <div
                className="flex justify-between mt-7 pt-7 border-t border-paper3 flex-wrap gap-3"
                style={{ animation: "fadeInRight 0.5s ease 0.45s both" }}
              >
                {TRUST_BADGES.map((badge) => (
                  <div key={badge.label} className="flex flex-col items-center gap-1 text-center">
                    <span className="text-lg leading-none">{badge.icon}</span>
                    <span className="font-body text-[9px] tracking-wider uppercase text-ink3 mt-1">
                      {badge.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Accordions */}
              <div
                className="mt-7 border-t border-paper3"
                style={{ animation: "fadeInRight 0.5s ease 0.5s both" }}
              >
                {accordions.map((acc) => (
                  <div key={acc.id} className="border-b border-paper3">
                    <button
                      onClick={() => setOpenAccordion(openAccordion === acc.id ? null : acc.id)}
                      className="flex items-center justify-between w-full py-4 text-left group"
                    >
                      <span className="font-body text-xs tracking-widest uppercase text-ink group-hover:text-sage transition-colors">
                        {acc.title}
                      </span>
                      <span
                        className={[
                          "text-ink3 text-xl leading-none transition-transform duration-300",
                          openAccordion === acc.id ? "rotate-45" : "",
                        ].join(" ")}
                        aria-hidden="true"
                      >
                        +
                      </span>
                    </button>
                    <div
                      className={[
                        "overflow-hidden transition-all duration-300 ease-in-out",
                        openAccordion === acc.id ? "max-h-40 pb-5" : "max-h-0",
                      ].join(" ")}
                    >
                      <p className="font-body text-sm text-ink3 leading-relaxed">{acc.body}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Collection tags */}
              {product.tags.length > 0 && (
                <div
                  className="mt-7 pt-7 border-t border-paper3"
                  style={{ animation: "fadeInRight 0.5s ease 0.55s both" }}
                >
                  <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-3">
                    Kollektion
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.tags.map((tag) => (
                      <span
                        key={tag.id}
                        className="font-body text-[10px] tracking-widest uppercase px-3 py-1 border border-paper3 text-ink3"
                      >
                        {tag.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* ── STICKY ADD-TO-CART BAR ────────────────────────────────────── */}
      <div
        className={[
          "fixed bottom-0 inset-x-0 z-50 bg-ink border-t border-ink3/30",
          "transition-transform duration-300 ease-out",
          stickyVisible ? "translate-y-0" : "translate-y-full",
        ].join(" ")}
      >
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-4">
          {product.images[0]?.src && (
            <div className="relative w-12 h-12 shrink-0 overflow-hidden bg-paper3">
              <Image
                src={product.images[0].src}
                alt={product.name}
                fill
                unoptimized
                sizes="48px"
                className="object-contain p-1"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="font-heading text-lg text-paper leading-tight truncate">{product.name}</p>
            <p className="font-body text-xs text-ink3">{displayPriceFmt}</p>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={!inStock}
            className={[
              "shrink-0 inline-flex items-center justify-center gap-2 h-11 px-8",
              "font-body text-xs tracking-widest uppercase transition-colors",
              added
                ? "bg-sage text-paper"
                : "bg-paper text-ink hover:bg-sage hover:text-paper",
            ].join(" ")}
          >
            {added ? (
              <>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
                Hinzugefügt
              </>
            ) : (
              "In den Warenkorb"
            )}
          </button>
        </div>
      </div>

      {/* ── SIZE GUIDE MODAL ─────────────────────────────────────────── */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="bg-paper w-full sm:max-w-lg mx-0 sm:mx-6 p-8 sm:p-10 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-heading text-3xl text-ink">Größentabelle</h2>
              <button
                onClick={() => setSizeGuideOpen(false)}
                className="font-body text-2xl leading-none text-ink3 hover:text-ink transition-colors"
                aria-label="Schließen"
              >
                ×
              </button>
            </div>

            <table className="w-full">
              <thead>
                <tr className="border-b border-paper3">
                  {["Größe", "Brust (cm)", "Taille (cm)", "Länge (cm)"].map((h) => (
                    <th
                      key={h}
                      className="font-body text-[10px] tracking-widest uppercase text-tan text-left pb-3 pr-4"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SIZE_GUIDE.map((row, i) => (
                  <tr key={row.size} className={i % 2 === 0 ? "bg-paper2/40" : ""}>
                    <td className="font-body text-xs tracking-widest uppercase text-ink py-3 pl-1 pr-4">
                      {row.size}
                    </td>
                    <td className="font-body text-xs text-ink3 py-3 pr-4">{row.brust}</td>
                    <td className="font-body text-xs text-ink3 py-3 pr-4">{row.taille}</td>
                    <td className="font-body text-xs text-ink3 py-3">{row.laenge}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="font-body text-[11px] text-ink3 mt-6 leading-relaxed">
              Alle Maße in Zentimeter. Für eine genaue Passform empfehlen wir, vor dem Kauf Maß zu nehmen.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
