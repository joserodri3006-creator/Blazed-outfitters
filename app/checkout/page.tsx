"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { useCart } from "@/context/CartContext";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

/* ── Stripe payment form (inner) ─────────────────────────────────────── */

function PaymentForm({
  clientSecret,
  billing,
  onSuccess,
}: {
  clientSecret: string;
  billing: { first_name: string; last_name: string; email: string; phone?: string; address_1: string; city: string; postcode: string; country: string };
  onSuccess: (orderId: number) => void;
}) {
  const stripe   = useStripe();
  const elements = useElements();
  const [error,      setError]      = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);
    setError(null);

    try {
      const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + "/checkout/danke",
          payment_method_data: {
            billing_details: {
              name:  `${billing.first_name} ${billing.last_name}`,
              email: billing.email,
              phone: billing.phone ?? "",
              address: {
                line1:       billing.address_1,
                city:        billing.city,
                postal_code: billing.postcode,
                country:     billing.country,
                state:       "",
                line2:       "",
              },
            },
          },
        },
        redirect: "if_required",
      });

      if (stripeError) {
        setError(stripeError.message ?? "Zahlung fehlgeschlagen.");
        setProcessing(false);
        return;
      }

      if (paymentIntent?.status === "succeeded") {
        onSuccess(0);
      } else {
        // Payment requires redirect — browser will navigate away
        // processing stays true intentionally while redirect happens
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unbekannter Fehler bei der Zahlung.");
      setProcessing(false);
    }
  }

  return (
    <form onSubmit={handlePay} className="space-y-6">
      <PaymentElement
        options={{
          layout: "tabs",
          fields: { billingDetails: { address: "never" } },
        }}
      />
      {error && (
        <p className="font-body text-sm text-red-400">{error}</p>
      )}
      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full h-14 bg-ink text-paper font-body text-xs tracking-[0.25em] uppercase hover:bg-sage disabled:opacity-60 disabled:cursor-wait transition-colors active:scale-[0.98]"
      >
        {processing ? "Zahlung wird verarbeitet…" : "Jetzt bezahlen →"}
      </button>
    </form>
  );
}

/* ── Main checkout page ──────────────────────────────────────────────── */

type Step = "details" | "payment";

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const router = useRouter();

  const [step,         setStep]         = useState<Step>("details");
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState<string | null>(null);

  const [form, setForm] = useState({
    first_name: "",
    last_name:  "",
    email:      "",
    phone:      "",
    address_1:  "",
    address_2:  "",
    city:       "",
    postcode:   "",
    country:    "DE",
  });

  // Redirect to cart if empty
  useEffect(() => {
    if (items.length === 0) router.replace("/cart");
  }, [items, router]);

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleDetails(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, billing: form }),
    });

    const data = await res.json() as { clientSecret?: string; error?: string; detail?: string; woo_status?: number };

    if (!res.ok || !data.clientSecret) {
      setError(data.error ?? "Fehler beim Erstellen der Bestellung.");
      if (data.detail) console.error("[checkout] detail:", data.detail, "woo_status:", data.woo_status);
      setLoading(false);
      return;
    }

    setClientSecret(data.clientSecret);
    setStep("payment");
    setLoading(false);
  }

  function handleSuccess() {
    clearCart();
    router.push("/checkout/danke");
  }

  const inputCls =
    "w-full h-11 px-4 bg-paper border border-paper3 text-ink font-body text-sm placeholder:text-ink3 focus:outline-none focus:border-ink transition-colors";
  const labelCls = "font-body text-[10px] tracking-widest uppercase text-ink3 mb-1 block";

  if (items.length === 0) return null;

  return (
    <main className="flex-1 bg-paper2">
      {/* Header */}
      <div className="border-b border-paper3 bg-paper">
        <div className="max-w-6xl mx-auto px-6 py-7 flex items-center justify-between">
          <p className="font-heading text-2xl text-ink">Blazed Outfitters</p>
          <div className="flex items-center gap-2 font-body text-[10px] tracking-[0.2em] uppercase text-ink3">
            <span className={step === "details" ? "text-ink" : ""}>Adresse</span>
            <span className="mx-2">›</span>
            <span className={step === "payment" ? "text-ink" : ""}>Zahlung</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-10 grid lg:grid-cols-[1fr_420px] gap-10 items-start">

        {/* ── LEFT: form ────────────────────────────────────────────── */}
        <div className="bg-paper p-8 rounded-sm">

          {step === "details" && (
            <form onSubmit={handleDetails} className="space-y-6">
              <h1 className="font-heading text-2xl text-ink mb-2">Lieferadresse</h1>

              {/* Name row */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Vorname *</label>
                  <input required value={form.first_name} onChange={set("first_name")} className={inputCls} placeholder="Max" />
                </div>
                <div>
                  <label className={labelCls}>Nachname *</label>
                  <input required value={form.last_name} onChange={set("last_name")} className={inputCls} placeholder="Mustermann" />
                </div>
              </div>

              {/* Email + Phone */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>E-Mail *</label>
                  <input required type="email" value={form.email} onChange={set("email")} className={inputCls} placeholder="deine@email.de" />
                </div>
                <div>
                  <label className={labelCls}>Telefon</label>
                  <input type="tel" value={form.phone} onChange={set("phone")} className={inputCls} placeholder="+49 170 1234567" />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className={labelCls}>Straße &amp; Hausnummer *</label>
                <input required value={form.address_1} onChange={set("address_1")} className={inputCls} placeholder="Musterstraße 1" />
              </div>
              <div>
                <label className={labelCls}>Adresszusatz</label>
                <input value={form.address_2} onChange={set("address_2")} className={inputCls} placeholder="Wohnung, Etage, c/o …" />
              </div>

              {/* City + Postcode */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>PLZ *</label>
                  <input required value={form.postcode} onChange={set("postcode")} className={inputCls} placeholder="60313" />
                </div>
                <div>
                  <label className={labelCls}>Stadt *</label>
                  <input required value={form.city} onChange={set("city")} className={inputCls} placeholder="Frankfurt am Main" />
                </div>
              </div>

              {/* Country */}
              <div>
                <label className={labelCls}>Land *</label>
                <select required value={form.country} onChange={set("country")} className={inputCls}>
                  <option value="DE">Deutschland</option>
                  <option value="AT">Österreich</option>
                  <option value="CH">Schweiz</option>
                </select>
              </div>

              {error && <p className="font-body text-sm text-red-400">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 bg-ink text-paper font-body text-xs tracking-[0.25em] uppercase hover:bg-sage disabled:opacity-60 transition-colors"
              >
                {loading ? "Wird geladen…" : "Weiter zur Zahlung →"}
              </button>
            </form>
          )}

          {step === "payment" && clientSecret && (
            <div>
              <button
                onClick={() => setStep("details")}
                className="font-body text-[10px] tracking-widest uppercase text-ink3 hover:text-ink mb-6 flex items-center gap-2 transition-colors"
              >
                ← Zurück zur Adresse
              </button>
              <h1 className="font-heading text-2xl text-ink mb-6">Zahlung</h1>
              <Elements
                stripe={stripePromise}
                options={{
                  clientSecret,
                  appearance: {
                    theme: "flat",
                    variables: {
                      colorPrimary:    "#1a1a18",
                      colorBackground: "#ffffff",
                      fontFamily:      "Jost, sans-serif",
                      borderRadius:    "0px",
                    },
                  },
                }}
              >
                <PaymentForm clientSecret={clientSecret} billing={form} onSuccess={handleSuccess} />
              </Elements>
            </div>
          )}
        </div>

        {/* ── RIGHT: order summary ───────────────────────────────────── */}
        <div className="lg:sticky lg:top-24 space-y-4">
          <div className="bg-paper p-6 rounded-sm">
            <h2 className="font-heading text-xl text-ink mb-5">Deine Bestellung</h2>

            <div className="space-y-4 mb-6">
              {items.map((item) => (
                <div key={`${item.id}::${item.size}::${item.color}`} className="flex gap-3 items-center">
                  <div className="relative w-14 h-14 shrink-0 bg-paper2 rounded-sm overflow-hidden">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill sizes="56px" className="object-contain p-1" />
                    ) : (
                      <div className="w-full h-full bg-paper3" />
                    )}
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-ink text-paper font-body text-[9px] flex items-center justify-center">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-xs text-ink leading-snug line-clamp-1">{item.name}</p>
                    {item.size  && <p className="font-body text-[10px] text-ink3">Größe: {item.size}</p>}
                    {item.color && <p className="font-body text-[10px] text-ink3">Farbe: {item.color}</p>}
                  </div>
                  <p className="font-body text-xs text-ink shrink-0">
                    €{(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-paper3 pt-4 space-y-2">
              <div className="flex justify-between">
                <span className="font-body text-xs text-ink3">Zwischensumme</span>
                <span className="font-body text-xs text-ink">€{total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-body text-xs text-ink3">Versand</span>
                <span className="font-body text-xs text-sage">Kostenlos</span>
              </div>
            </div>

            <div className="border-t border-paper3 mt-4 pt-4 flex justify-between items-baseline">
              <span className="font-body text-xs tracking-widest uppercase text-ink3">Gesamt</span>
              <span className="font-heading text-2xl text-ink">€{total.toFixed(2)}</span>
            </div>
            <p className="font-body text-[10px] text-ink3 text-right mt-0.5">inkl. MwSt.</p>
          </div>

          {/* Trust */}
          <div className="bg-paper p-5 rounded-sm flex flex-col gap-2">
            {[
              { icon: "🔒", label: "SSL-gesicherte Zahlung" },
              { icon: "🚚", label: "Kostenloser Versand" },
              { icon: "↩",  label: "30 Tage Rückgabe" },
            ].map(({ icon, label }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="text-sm">{icon}</span>
                <span className="font-body text-[10px] tracking-wider uppercase text-ink3">{label}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}
