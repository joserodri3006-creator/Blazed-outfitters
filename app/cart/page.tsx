'use client';

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";

const TRUST = [
  { icon: "🚚", label: "Kostenloser Versand" },
  { icon: "↩",  label: "30 Tage Rückgabe" },
  { icon: "🔒", label: "Sichere Zahlung" },
];

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, clearCart, total } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<null | {
    code: string;
    discountAmount: number;
    totalAfterDiscount: number;
    affiliate: { slug: string; displayName: string };
  }>(null);
  const [couponError, setCouponError] = useState("");

  function handleCheckout() {
    setCheckingOut(true);
    const item = items[0];
    const url = new URL("https://blazedoutfitters.com/warenkorb/");
    url.searchParams.set("add-to-cart", String(item.id));
    url.searchParams.set("quantity", String(item.quantity));
    if (item.variation_id) {
      url.searchParams.set("variation_id", String(item.variation_id));
    }
    if (coupon) {
      url.searchParams.set("blazed_coupon", coupon.code);
      url.searchParams.set("ref", coupon.affiliate.slug);
    }
    window.location.href = url.toString();
  }

  async function applyCoupon() {
    setCouponError("");
    setCoupon(null);
    const res = await fetch("/api/checkout/apply-coupon", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: couponCode, subtotal: total }),
    });
    const data = await res.json();
    if (!res.ok) {
      setCouponError(data.error ?? "Rabattcode nicht gefunden.");
      return;
    }
    setCoupon(data);
  }

  if (items.length === 0) {
    return (
      <main className="flex-1 bg-paper">
        <div className="max-w-7xl mx-auto px-6 py-24 flex flex-col items-center text-center gap-6">
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan">Warenkorb</p>
          <h1 className="font-heading italic text-[clamp(2.5rem,5vw,4rem)] text-ink">Dein Warenkorb ist leer</h1>
          <p className="font-body text-sm text-ink3 max-w-sm leading-relaxed">
            Entdecke unsere Kollektion und füge Produkte hinzu, die du liebst.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center justify-center h-12 px-10 bg-ink text-paper font-body text-xs tracking-[0.25em] uppercase hover:bg-sage transition-colors"
          >
            Zum Shop
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-paper">
      {/* Header */}
      <div className="border-b border-paper3 bg-paper2">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-1">Mein</p>
          <h1 className="font-heading italic text-[clamp(2rem,4vw,3rem)] text-ink">Warenkorb</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid lg:grid-cols-[60fr_40fr] gap-10 items-start">

          {/* ── LEFT: Cart items ───────────────────────────────────── */}
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={`${item.id}::${item.size}::${item.color}`}
                className="flex gap-4 bg-paper2 p-5 rounded-sm"
              >
                {/* Image */}
                <div
                  className="relative w-20 h-20 shrink-0 rounded-sm overflow-hidden"
                  style={{ backgroundColor: "#fff", boxShadow: "0 1px 8px rgba(0,0,0,0.06)" }}
                >
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-contain p-1"
                    />
                  ) : (
                    <div className="w-full h-full bg-paper3" />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/shop/${item.slug}`}
                      className="font-heading text-xl text-ink leading-tight hover:text-sage transition-colors line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <button
                      onClick={() => removeFromCart(item.id, item.size, item.color)}
                      aria-label="Entfernen"
                      className="shrink-0 font-body text-xl leading-none text-ink3 hover:text-ink transition-colors mt-0.5"
                    >
                      ×
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-3 mt-1 mb-3">
                    {item.size && (
                      <span className="font-body text-[10px] tracking-widest uppercase text-ink3">
                        Größe: {item.size}
                      </span>
                    )}
                    {item.color && (
                      <span className="font-body text-[10px] tracking-widest uppercase text-ink3">
                        Farbe: {item.color}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    {/* Qty selector */}
                    <div className="flex items-center border border-paper3 rounded-sm">
                      <button
                        onClick={() => updateQuantity(item.id, item.size, item.color, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-ink3 hover:text-ink hover:bg-paper3 transition-colors font-body text-base"
                        aria-label="Weniger"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-body text-xs text-ink">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.size, item.color, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-ink3 hover:text-ink hover:bg-paper3 transition-colors font-body text-base"
                        aria-label="Mehr"
                      >
                        +
                      </button>
                    </div>

                    {/* Line price */}
                    <p className="font-heading text-xl text-ink">
                      €{(parseFloat(item.price) * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {/* Clear cart */}
            <div className="flex justify-end pt-2">
              <button
                onClick={clearCart}
                className="font-body text-[10px] tracking-widest uppercase text-ink3 hover:text-ink underline underline-offset-2 transition-colors"
              >
                Warenkorb leeren
              </button>
            </div>
          </div>

          {/* ── RIGHT: Order summary ───────────────────────────────── */}
          <div className="lg:sticky lg:top-24">
            <div className="bg-paper2 p-8 rounded-sm">
              <h2 className="font-heading text-2xl text-ink mb-6">Bestellübersicht</h2>

              {/* Line items summary */}
              <div className="space-y-3 mb-6">
                {items.map((item) => (
                  <div
                    key={`sum-${item.id}::${item.size}::${item.color}`}
                    className="flex justify-between gap-2"
                  >
                    <span className="font-body text-xs text-ink3 leading-snug flex-1">
                      {item.name}
                      {item.size && <span className="text-tan"> · {item.size}</span>}
                      <span className="text-tan"> × {item.quantity}</span>
                    </span>
                    <span className="font-body text-xs text-ink shrink-0">
                      €{(parseFloat(item.price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-paper3 pt-5 space-y-3">
                <div className="flex justify-between">
                  <span className="font-body text-xs tracking-widest uppercase text-ink3">Zwischensumme</span>
                  <span className="font-body text-xs text-ink">€{total.toFixed(2)}</span>
                </div>
                {coupon && (
                  <div className="flex justify-between">
                    <span className="font-body text-xs tracking-widest uppercase text-sage">Rabatt {coupon.code}</span>
                    <span className="font-body text-xs text-sage">-€{coupon.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="font-body text-xs tracking-widest uppercase text-ink3">Versand</span>
                  <span className="font-body text-xs text-sage">Kostenlos</span>
                </div>
              </div>

              <div className="border-t border-paper3 mt-5 pt-5">
                <label className="font-body text-[10px] tracking-[0.2em] uppercase text-ink3">
                  Rabattcode
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="min-w-0 flex-1 h-10 bg-paper border border-paper3 px-3 font-body text-sm text-ink focus:outline-none focus:border-ink"
                  />
                  <button
                    onClick={applyCoupon}
                    className="h-10 px-4 bg-ink text-paper font-body text-[10px] tracking-[0.2em] uppercase hover:bg-sage"
                  >
                    OK
                  </button>
                </div>
                {coupon && (
                  <p className="font-body text-[10px] text-sage mt-2">
                    {coupon.affiliate.displayName} Code angewendet.
                  </p>
                )}
                {couponError && (
                  <p className="font-body text-[10px] text-ink3 mt-2">
                    {couponError}
                  </p>
                )}
              </div>

              <div className="border-t border-paper3 mt-5 pt-5 flex justify-between items-baseline">
                <span className="font-body text-xs tracking-widest uppercase text-ink3">Gesamt</span>
                <span className="font-heading text-3xl text-ink">€{(coupon?.totalAfterDiscount ?? total).toFixed(2)}</span>
              </div>

              <p className="font-body text-[10px] text-ink3 mt-1 text-right">inkl. MwSt.</p>

              {/* Checkout button */}
              <button
                onClick={handleCheckout}
                disabled={checkingOut}
                className={[
                  "mt-6 flex items-center justify-center w-full h-14",
                  "font-body text-xs tracking-[0.25em] uppercase",
                  "transition-all duration-200 active:scale-[0.98]",
                  checkingOut
                    ? "bg-ink3 text-paper cursor-wait"
                    : "bg-ink text-paper hover:bg-sage hover:-translate-y-0.5 shadow-sm hover:shadow-md",
                ].join(" ")}
              >
                {checkingOut ? "Wird weitergeleitet…" : "Zur Kasse →"}
              </button>

              <p className="font-body text-[10px] text-ink3 italic text-center mt-2 leading-relaxed">
                Du wirst zu blazedoutfitters.com weitergeleitet um die Bestellung abzuschließen.
              </p>

              {/* Continue shopping */}
              <Link
                href="/shop"
                className="mt-3 flex items-center justify-center w-full h-11 font-body text-xs tracking-[0.2em] uppercase border border-ink3 text-ink3 hover:border-ink hover:text-ink transition-colors"
              >
                Weiter einkaufen
              </Link>

              {/* Trust badges */}
              <div className="flex justify-between mt-7 pt-6 border-t border-paper3">
                {TRUST.map(({ icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-1 text-center">
                    <span className="text-base leading-none">{icon}</span>
                    <span className="font-body text-[9px] tracking-wider uppercase text-ink3 mt-0.5">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}
