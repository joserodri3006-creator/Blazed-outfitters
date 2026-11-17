"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";

const VALUES = [10, 25, 50, 75, 100, 150];

export default function GiftcardPage() {
  const router = useRouter();
  const { addToCart } = useCart();
  const [value, setValue] = useState(50);

  function addGiftcard() {
    addToCart({
      id: -100000 - value,
      name: `Blazed Outfitters Gutschein ${value} €`,
      price: value.toFixed(2),
      image: "/images/blazed-giftcard-product.jpg",
      size: "",
      color: "",
      quantity: 1,
      slug: `blazed-giftcard-${value}`,
      source: "supabase",
      giftCard: { value },
    });
    router.push("/cart");
  }

  return (
    <main className="min-h-screen bg-paper2 px-6 py-12 md:py-16">
      <div className="mx-auto max-w-6xl">
        <Link href="/shop" className="font-body text-xs uppercase tracking-[0.25em] text-ink3 hover:text-ink">← Zurück zum Shop</Link>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <section>
            <div className="relative overflow-hidden rounded-sm bg-white shadow-xl">
              <Image src="/images/blazed-giftcard-product.jpg" alt="Blazed Outfitters digitaler Gutschein" width={1200} height={800} priority className="h-auto w-full object-contain" />
              <span className="absolute bottom-5 right-5 rounded-full bg-[#1f3d2b] px-5 py-2.5 font-body text-lg font-semibold text-[#c8f030] shadow-lg">{value} €</span>
            </div>
          </section>

          <section className="rounded-sm bg-paper p-7 md:p-10">
            <p className="font-body text-[11px] uppercase tracking-[0.35em] text-sage">Digitaler Gutschein</p>
            <h1 className="mt-3 font-heading text-4xl leading-tight text-ink md:text-5xl">Schenk jemandem ein bisschen Blazed.</h1>
            <p className="mt-5 font-body text-base leading-7 text-ink3">Wähle den Wert aus und lege den Gutschein wie ein normales Produkt in den Warenkorb. Die E-Mail-Adresse für den Versand gibst du anschließend ganz normal beim Checkout ein.</p>

            <div className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {VALUES.map((amount) => <button key={amount} type="button" onClick={() => setValue(amount)} className={`border px-3 py-3 font-body text-sm transition-colors ${value === amount ? "border-ink bg-ink text-paper" : "border-paper3 bg-paper text-ink hover:border-ink"}`}>{amount} €</button>)}
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div className="border border-paper3 p-4"><p className="font-body text-[10px] uppercase tracking-[0.25em] text-ink3">Digital</p><p className="mt-2 font-body text-sm text-ink">Kein Versand. Code per E-Mail.</p></div>
              <div className="border border-paper3 p-4"><p className="font-body text-[10px] uppercase tracking-[0.25em] text-ink3">Gültigkeit</p><p className="mt-2 font-body text-sm text-ink">3 Jahre ab Kaufdatum.</p></div>
            </div>

            <p className="mt-5 font-body text-xs leading-5 text-ink3">Der Gutschein ist nicht gegen Bargeld einlösbar. Beim Kauf des Gutscheins kann kein Rabattcode verwendet werden.</p>
            <button type="button" onClick={addGiftcard} className="mt-6 h-13 w-full bg-ink px-5 py-4 font-body text-xs uppercase tracking-[0.25em] text-paper transition-colors hover:bg-sage">In den Warenkorb · {value} €</button>
          </section>
        </div>
      </div>
    </main>
  );
}
