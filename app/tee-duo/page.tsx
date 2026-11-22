"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";

type DuoCategory = "tee" | "pullover" | "hoodie";
type Choice = { name: string; slug: string; image: string };

const DUO_CONFIG: Record<DuoCategory, { label: string; price: number; regular: number; saving: string; intro: string; choices: Choice[] }> = {
  tee: {
    label: "T-Shirt Duo", price: 39.90, regular: 56, saving: "16,10 €", intro: "Zwei T-Shirts deiner Wahl. Auch verschiedene Motive und Größen sind möglich.",
    choices: [
      ["Good Vibes – Weiß", "unisex-t-shirt-good-vibes-weiss", "blazed_outfitters/t-shirt-good-vibes-wei-0-1789124385093.jpg"],
      ["Good Vibes – Schwarz", "unisex-bio-baumwoll-t-shirt", "blazed_outfitters/t-shirt-good-vibes-schwarz-0-1789124383314.jpg"],
      ["Just Keep Moving", "t-shirt-just-keep-moving", "blazed_outfitters/t-shirt-just-keep-moving-0-1789124380678.jpg"],
      ["Let’s Grow Together", "t-shirt-lets-grow-together", "blazed_outfitters/t-shirt-lets-grow-together-0-1789124370400.jpg"],
      ["Inhale the Good Stuff", "t-shirt-inhale-the-good-stuff", "blazed_outfitters/t-shirt-inhale-the-good-stuff-0-1789124366988.jpg"],
      ["Blazed Urban", "t-shirt-blazed-outfitters-urban", "blazed_outfitters/t-shirt-blazed-outfitters-urban-0-1789124350735.jpg"],
    ].map(([name, slug, image]) => ({ name, slug, image })),
  },
  pullover: {
    label: "Pullover Duo", price: 89.90, regular: 110, saving: "20,10 €", intro: "Zwei ausgewählte Pullover für deine Winter-Layering-Rotation.",
    choices: [
      ["JUST BLAZED. Signature Crewneck", "just-blazed-signature-crewneck", "blazed_outfitters/36d11c03-d4dd-445f-af17-824f194e62a0/Just_Blaze_front_mit_Model.jpg"],
      ["Pullover – High Life", "pullover-high-life", "blazed_outfitters/pullover-high-life-0-1789124292876.jpg"],
      ["Pullover – Just Keep Moving", "pullover-just-keep-moving", "blazed_outfitters/pullover-just-keep-moving-0-1789124287160.jpg"],
    ].map(([name, slug, image]) => ({ name, slug, image })),
  },
  hoodie: {
    label: "Hoodie Duo", price: 99.90, regular: 0, saving: "", intro: "Zwei ausgewählte Hoodies. Mehr Layer, mehr Möglichkeiten, ein klarer Blazed-Look.",
    choices: [
      ["JUST BLAZED. No Explanation Hoodie", "just-blazed-no-explanation-hoodie", "blazed_outfitters/f720a0db-feac-4dc6-a815-222f018a6540/JB_Back.jpg"],
      ["JUST BLAZED. Essential Zip Hoodie", "just-blazed-essential-zip-hoodie", "blazed_outfitters/1f44d7f5-070f-4282-b14f-614d76503ec4/Marine_blue_Zip_hoodie_mit_Mode.jpg"],
      ["Hoodie – High Life", "hoodie-high-life", "blazed_outfitters/hoodie-high-life-0-1789124319213.jpg"],
      ["Hoodie – Just Keep Moving", "hoodie-just-keep-moving-forward", "blazed_outfitters/hoodie-just-keep-moving-0-1789124308793.jpg"],
      ["Good Times And High Times", "hoodie-good-times-and-high-times-white-edition", "blazed_outfitters/hoodie-good-times-and-high-times-white-edition-0-1789124296608.jpg"],
    ].map(([name, slug, image]) => ({ name, slug, image })),
  },
};

const SIZES = ["S", "M", "L", "XL", "XXL"];
const imageUrl = (path: string) => `/api/sb-image?path=${encodeURIComponent(path)}`;

export default function TeeDuoPage() {
  const router = useRouter();
  const { addToCart } = useCart();
  const [category, setCategory] = useState<DuoCategory>("tee");
  const [first, setFirst] = useState({ slug: DUO_CONFIG.tee.choices[0].slug, size: "M" });
  const [second, setSecond] = useState({ slug: DUO_CONFIG.tee.choices[1].slug, size: "M" });
  const [added, setAdded] = useState(false);
  const config = DUO_CONFIG[category];
  const firstProduct = useMemo(() => config.choices.find((choice) => choice.slug === first.slug) ?? config.choices[0], [config, first.slug]);
  const secondProduct = useMemo(() => config.choices.find((choice) => choice.slug === second.slug) ?? config.choices[1] ?? config.choices[0], [config, second.slug]);

  function changeCategory(next: DuoCategory) {
    setCategory(next);
    setFirst({ slug: DUO_CONFIG[next].choices[0].slug, size: "M" });
    setSecond({ slug: DUO_CONFIG[next].choices[1]?.slug ?? DUO_CONFIG[next].choices[0].slug, size: "M" });
    setAdded(false);
  }

  function addBundle() {
    addToCart({
      id: -220026 - ["tee", "pullover", "hoodie"].indexOf(category),
      name: `Blazed ${config.label}`,
      price: config.price.toFixed(2),
      image: imageUrl(firstProduct.image),
      size: `${first.size} + ${second.size}`,
      color: "",
      quantity: 1,
      slug: "tee-duo",
      source: "supabase",
      bundle: { type: "duo", category, items: [first, second] },
    });
    setAdded(true);
    setTimeout(() => router.push("/cart"), 450);
  }

  return (
    <main className="min-h-screen bg-paper2 px-6 py-12 md:py-16">
      <div className="mx-auto max-w-6xl">
        <Link href="/shop" className="font-body text-xs uppercase tracking-[0.25em] text-ink3 hover:text-ink">← Zurück zum Shop</Link>
        <div className="mt-8 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <section className="overflow-hidden bg-white shadow-xl">
            <div className="relative aspect-square bg-white">
              <Image src={imageUrl(firstProduct.image)} alt={firstProduct.name} fill unoptimized sizes="(min-width: 1024px) 45vw, 100vw" className="object-contain p-8" priority />
              <span className="absolute left-5 top-5 bg-[#c8f030] px-3 py-1 font-body text-[10px] uppercase tracking-[0.25em] text-ink">Black Week</span>
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-paper3 p-3">
              {[firstProduct, secondProduct].map((product, index) => <div key={`${product.slug}-${index}`} className="relative aspect-square bg-white"><Image src={imageUrl(product.image)} alt={product.name} fill unoptimized sizes="20vw" className="object-contain p-2" /></div>)}
            </div>
          </section>

          <section className="bg-paper p-7 md:p-10">
            <p className="font-body text-[11px] uppercase tracking-[0.35em] text-sage">Choose your signal · Duo Day</p>
            <h1 className="mt-3 font-heading text-4xl leading-tight text-ink md:text-5xl">Build your Duo</h1>
            <p className="mt-4 font-body text-base leading-7 text-ink3">{config.intro}</p>
            <div className="mt-5 flex items-baseline gap-3"><span className="font-heading text-3xl text-ink">{config.price.toFixed(2).replace(".", ",")} €</span>{config.regular > 0 && <><span className="font-body text-sm text-ink3 line-through">{config.regular.toFixed(2).replace(".", ",")} €</span><span className="font-body text-xs font-semibold uppercase tracking-widest text-sage">Du sparst {config.saving}</span></>}</div>

            <div className="mt-7 grid grid-cols-3 gap-2 border-y border-paper3 py-3">
              {(["tee", "pullover", "hoodie"] as DuoCategory[]).map((item) => <button key={item} type="button" onClick={() => changeCategory(item)} className={`px-2 py-3 font-body text-[10px] uppercase tracking-widest transition-colors ${category === item ? "bg-ink text-paper" : "bg-paper2 text-ink3 hover:bg-paper3"}`}>{DUO_CONFIG[item].label}</button>)}
            </div>

            {[{ label: "Piece 1", value: first, set: setFirst }, { label: "Piece 2", value: second, set: setSecond }].map(({ label, value, set }) => (
              <div key={label} className="mt-7 border-t border-paper3 pt-5"><p className="font-body text-[10px] uppercase tracking-[0.25em] text-ink3">{label}</p><div className="mt-2 grid gap-3 sm:grid-cols-[1fr_110px]"><select value={value.slug} onChange={(event) => set({ ...value, slug: event.target.value })} className="h-12 border border-paper3 bg-paper2 px-3 font-body text-sm text-ink outline-none focus:border-ink">{config.choices.map((choice) => <option key={choice.slug} value={choice.slug}>{choice.name}</option>)}</select><select value={value.size} onChange={(event) => set({ ...value, size: event.target.value })} className="h-12 border border-paper3 bg-paper2 px-3 font-body text-sm text-ink outline-none focus:border-ink">{SIZES.map((size) => <option key={size}>{size}</option>)}</select></div></div>
            ))}

            <button type="button" onClick={addBundle} className="mt-8 h-13 w-full bg-ink px-5 py-4 font-body text-xs uppercase tracking-[0.25em] text-paper transition-colors hover:bg-sage">{added ? "Zum Warenkorb hinzugefügt" : `${config.label} in den Warenkorb · ${config.price.toFixed(2).replace(".", ",")} €`}</button>
            <p className="mt-4 font-body text-xs leading-5 text-ink3">Der Bundlepreis gilt als Black-Week-Angebot und kann nicht mit weiteren Rabattcodes kombiniert werden. Beide Größen werden beim Checkout und bei der Bestandsprüfung einzeln berücksichtigt.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
