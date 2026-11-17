"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";

const START_AT = Date.parse("2026-11-18T08:00:00.000Z");
const DUO_PRICE = 39.90;
const SIZES = ["S", "M", "L", "XL", "XXL"];
const SHIRTS = [
  { name: "Good Vibes – Weiß", slug: "unisex-t-shirt-good-vibes-weiss", image: "/api/sb-image?path=blazed_outfitters%2Ft-shirt-good-vibes-wei-0-1789124385093.jpg" },
  { name: "Good Vibes – Schwarz", slug: "unisex-bio-baumwoll-t-shirt", image: "/api/sb-image?path=blazed_outfitters%2Ft-shirt-good-vibes-schwarz-0-1789124383314.jpg" },
  { name: "Just Keep Moving", slug: "t-shirt-just-keep-moving", image: "/api/sb-image?path=blazed_outfitters%2Ft-shirt-just-keep-moving-0-1789124380678.jpg" },
  { name: "Let’s Grow Together", slug: "t-shirt-lets-grow-together", image: "/api/sb-image?path=blazed_outfitters%2Ft-shirt-lets-grow-together-0-1789124370400.jpg" },
  { name: "Inhale the Good Stuff", slug: "t-shirt-inhale-the-good-stuff", image: "/api/sb-image?path=blazed_outfitters%2Ft-shirt-inhale-the-good-stuff-0-1789124366988.jpg" },
  { name: "420 It’s a Lifestyle", slug: "t-shirt-420-its-a-lifestyle", image: "/api/sb-image?path=blazed_outfitters%2Ft-shirt-420-its-a-lifestyle-0-1789124363574.jpg" },
  { name: "Gold Leaf", slug: "t-shirt-blazed-outfitters-gold-leaf", image: "/api/sb-image?path=blazed_outfitters%2Ft-shirt-blazed-outfitters-gold-leaf-0-1789124360445.jpg" },
  { name: "Blazed Urban", slug: "t-shirt-blazed-outfitters-urban", image: "/api/sb-image?path=blazed_outfitters%2Ft-shirt-blazed-outfitters-urban-0-1789124350735.jpg" },
  { name: "Blazed Flame Leaf", slug: "t-shirt-blazed-flame-leaf", image: "/api/sb-image?path=blazed_outfitters%2Ft-shirt-blazed-flame-leaf-0-1789124245157.jpg" },
  { name: "Blazed Vibes", slug: "t-shirt-blazed-vibes", image: "/api/sb-image?path=blazed_outfitters%2Ft-shirt-blazed-vibes-0-1789124225360.png" },
] as const;

type Selection = { slug: string; size: string };

export default function TeeDuoPage() {
  const router = useRouter();
  const { addToCart } = useCart();
  const [first, setFirst] = useState<Selection>({ slug: SHIRTS[0].slug, size: "M" });
  const [second, setSecond] = useState<Selection>({ slug: SHIRTS[1].slug, size: "M" });
  const [added, setAdded] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const firstProduct = useMemo(() => SHIRTS.find((shirt) => shirt.slug === first.slug) ?? SHIRTS[0], [first.slug]);
  const secondProduct = useMemo(() => SHIRTS.find((shirt) => shirt.slug === second.slug) ?? SHIRTS[1], [second.slug]);
  useEffect(() => {
    const timer = window.setTimeout(() => setIsLive(Date.now() >= START_AT), 0);
    return () => window.clearTimeout(timer);
  }, []);

  function addBundle() {
    addToCart({
      id: -220026,
      name: "Blazed Tee Duo",
      price: DUO_PRICE.toFixed(2),
      image: firstProduct.image,
      size: `${first.size} + ${second.size}`,
      color: "",
      quantity: 1,
      slug: "tee-duo",
      source: "supabase",
      bundle: {
        type: "tee_duo",
        items: [first, second],
      },
    });
    setAdded(true);
    setTimeout(() => router.push("/cart"), 450);
  }

  if (!isLive) {
    return <main className="min-h-screen bg-paper px-6 py-24 text-center"><p className="font-body text-[10px] uppercase tracking-[0.35em] text-tan">Black Week</p><h1 className="mt-4 font-heading text-5xl text-ink">Das Tee Duo kommt morgen.</h1><p className="mx-auto mt-5 max-w-md font-body text-sm leading-7 text-ink3">Ab dem 18.11. um 09:00 Uhr kannst du zwei Blazed T-Shirts deiner Wahl für 39,90 € sichern.</p><Link href="/shop" className="mt-8 inline-flex bg-ink px-8 py-4 font-body text-xs uppercase tracking-[0.25em] text-paper">Zurück zum Shop</Link></main>;
  }

  return (
    <main className="min-h-screen bg-paper2 px-6 py-12 md:py-16">
      <div className="mx-auto max-w-6xl">
        <Link href="/shop" className="font-body text-xs uppercase tracking-[0.25em] text-ink3 hover:text-ink">← Zurück zum Shop</Link>
        <div className="mt-8 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <section className="overflow-hidden bg-white shadow-xl">
            <div className="relative aspect-square bg-white">
              <Image src={firstProduct.image} alt="Blazed T-Shirt" fill unoptimized sizes="(min-width: 1024px) 45vw, 100vw" className="object-contain p-8" priority />
              <span className="absolute left-5 top-5 bg-[#c8f030] px-3 py-1 font-body text-[10px] uppercase tracking-[0.25em] text-ink">Black Week</span>
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-paper3 p-3">
              {[firstProduct, secondProduct].map((product, index) => <div key={`${product.slug}-${index}`} className="relative aspect-square bg-white"><Image src={product.image} alt={product.name} fill unoptimized sizes="20vw" className="object-contain p-2" /></div>)}
            </div>
          </section>

          <section className="bg-paper p-7 md:p-10">
            <p className="font-body text-[11px] uppercase tracking-[0.35em] text-sage">Black Week Bundle</p>
            <h1 className="mt-3 font-heading text-4xl leading-tight text-ink md:text-5xl">Blazed Tee Duo</h1>
            <p className="mt-4 font-body text-base leading-7 text-ink3">Wähle zwei T-Shirts deiner Wahl. Auch dasselbe Motiv zweimal ist möglich.</p>
            <div className="mt-5 flex items-baseline gap-3"><span className="font-heading text-3xl text-ink">39,90 €</span><span className="font-body text-sm text-ink3 line-through">56,00 €</span><span className="font-body text-xs font-semibold uppercase tracking-widest text-sage">Du sparst 16,10 €</span></div>

            {[{ label: "T-Shirt 1", value: first, set: setFirst }, { label: "T-Shirt 2", value: second, set: setSecond }].map(({ label, value, set }) => (
              <div key={label} className="mt-7 border-t border-paper3 pt-5"><p className="font-body text-[10px] uppercase tracking-[0.25em] text-ink3">{label}</p><div className="mt-2 grid gap-3 sm:grid-cols-[1fr_110px]"><select value={value.slug} onChange={(event) => set({ ...value, slug: event.target.value })} className="h-12 border border-paper3 bg-paper2 px-3 font-body text-sm text-ink outline-none focus:border-ink">{SHIRTS.map((shirt) => <option key={shirt.slug} value={shirt.slug}>{shirt.name}</option>)}</select><select value={value.size} onChange={(event) => set({ ...value, size: event.target.value })} className="h-12 border border-paper3 bg-paper2 px-3 font-body text-sm text-ink outline-none focus:border-ink">{SIZES.map((size) => <option key={size}>{size}</option>)}</select></div></div>
            ))}

            <button type="button" onClick={addBundle} className="mt-8 h-13 w-full bg-ink px-5 py-4 font-body text-xs uppercase tracking-[0.25em] text-paper transition-colors hover:bg-sage">{added ? "Zum Warenkorb hinzugefügt" : "Tee Duo in den Warenkorb · 39,90 €"}</button>
            <p className="mt-4 font-body text-xs leading-5 text-ink3">Der Bundlepreis gilt bereits als Black-Week-Angebot und kann nicht mit weiteren Rabattcodes kombiniert werden. Beide Größen werden beim Checkout und bei der Bestandsprüfung einzeln berücksichtigt.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
