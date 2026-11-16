"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

const VALUES = [25, 50, 75, 100, 150];

export default function GiftcardPage() {
  const router = useRouter();
  const { addToCart } = useCart();
  const [value, setValue] = useState(50);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [error, setError] = useState("");

  function addGiftcard(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = recipientEmail.trim().toLowerCase();
    if (!email || !email.includes("@")) {
      setError("Bitte eine gültige Empfänger-E-Mail eingeben.");
      return;
    }
    setError("");
    addToCart({
      id: -100000 - value,
      name: `Blazed Outfitters Gutschein ${value} €`,
      price: value.toFixed(2),
      image: "/brand/logo.png",
      size: "",
      color: "",
      quantity: 1,
      slug: `blazed-giftcard-${value}`,
      source: "supabase",
      giftCard: { value, recipientEmail: email, recipientName: recipientName.trim() || undefined },
    });
    router.push("/checkout");
  }

  return (
    <main className="min-h-screen bg-paper2 px-6 py-14">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_420px] lg:items-start">
        <section className="rounded-sm bg-paper p-8 md:p-12">
          <Link href="/shop" className="font-body text-xs uppercase tracking-[0.25em] text-ink3 hover:text-ink">← Zurück zum Shop</Link>
          <p className="mt-12 font-body text-[11px] uppercase tracking-[0.35em] text-sage">Digitaler Gutschein</p>
          <h1 className="mt-3 font-heading text-4xl leading-tight text-ink md:text-6xl">Schenk jemandem ein bisschen Blazed.</h1>
          <p className="mt-6 max-w-xl font-body text-base leading-7 text-ink3">Ein digitaler Gutschein für den Blazed Outfitters Shop. Der Gutscheincode wird nach erfolgreicher Zahlung per E-Mail verschickt.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="border border-paper3 p-4"><p className="font-body text-[10px] uppercase tracking-[0.25em] text-ink3">Digital</p><p className="mt-2 font-body text-sm text-ink">Kein Versand. Code per E-Mail.</p></div>
            <div className="border border-paper3 p-4"><p className="font-body text-[10px] uppercase tracking-[0.25em] text-ink3">Gültigkeit</p><p className="mt-2 font-body text-sm text-ink">3 Jahre ab Kaufdatum.</p></div>
          </div>
        </section>

        <form onSubmit={addGiftcard} className="rounded-sm bg-paper p-7 shadow-sm md:p-8">
          <h2 className="font-heading text-2xl text-ink">Gutscheinwert wählen</h2>
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {VALUES.map((amount) => <button key={amount} type="button" onClick={() => setValue(amount)} className={`border px-3 py-3 font-body text-sm transition-colors ${value === amount ? "border-ink bg-ink text-paper" : "border-paper3 bg-paper text-ink hover:border-ink"}`}>{amount} €</button>)}
          </div>
          <div className="mt-7 space-y-4">
            <div><label className="font-body text-[10px] uppercase tracking-[0.2em] text-ink3">E-Mail des Empfängers *</label><input required type="email" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} placeholder="name@beispiel.de" className="mt-1 h-11 w-full border border-paper3 bg-paper2 px-3 font-body text-sm text-ink outline-none focus:border-ink" /></div>
            <div><label className="font-body text-[10px] uppercase tracking-[0.2em] text-ink3">Name des Empfängers</label><input type="text" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} placeholder="optional" className="mt-1 h-11 w-full border border-paper3 bg-paper2 px-3 font-body text-sm text-ink outline-none focus:border-ink" /></div>
          </div>
          <p className="mt-5 font-body text-xs leading-5 text-ink3">Der Gutschein ist nicht gegen Bargeld einlösbar. Beim Kauf des Gutscheins kann kein Rabattcode verwendet werden.</p>
          {error && <p className="mt-4 bg-red-50 px-3 py-2 font-body text-sm text-red-700">{error}</p>}
          <button type="submit" className="mt-6 h-13 w-full bg-ink px-5 py-4 font-body text-xs uppercase tracking-[0.25em] text-paper transition-colors hover:bg-sage">Gutschein kaufen · {value} €</button>
        </form>
      </div>
    </main>
  );
}
