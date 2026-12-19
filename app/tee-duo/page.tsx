"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import type { WooProduct } from "@/lib/woocommerce";
import { isBlackWeekActive } from "@/lib/campaigns";

type DuoCategory = "tee" | "pullover" | "hoodie";
type Choice = { name: string; slug: string; image: string };

const DUO_PRICES = { tee: 39.90, pullover: 89.90, hoodie: 99.90 } as const;
const CATEGORY_LABELS = { tee: "T-Shirt Duo", pullover: "Pullover Duo", hoodie: "Hoodie Duo" } as const;
const CATEGORY_NOTES = { tee: "2 T-Shirts deiner Wahl", pullover: "2 Pullover deiner Wahl", hoodie: "2 Hoodies deiner Wahl" } as const;
const SIZES = ["S", "M", "L", "XL", "XXL"];

const STARTER_CHOICES: Record<DuoCategory, Choice[]> = {
  tee: [
    { name: "Good Vibes – Weiß", slug: "unisex-t-shirt-good-vibes-weiss", image: "blazed_outfitters/t-shirt-good-vibes-wei-0-1789124385093.jpg" },
    { name: "Good Vibes – Schwarz", slug: "unisex-bio-baumwoll-t-shirt", image: "blazed_outfitters/t-shirt-good-vibes-schwarz-0-1789124383314.jpg" },
    { name: "Just Keep Moving", slug: "t-shirt-just-keep-moving", image: "blazed_outfitters/t-shirt-just-keep-moving-0-1789124380678.jpg" },
  ],
  pullover: [{ name: "JUST BLAZED. Signature Crewneck", slug: "just-blazed-signature-crewneck", image: "blazed_outfitters/36d11c03-d4dd-445f-af17-824f194e62a0/Just_Blaze_front_mit_Model.jpg" }],
  hoodie: [{ name: "JUST BLAZED. Essential Zip Hoodie", slug: "just-blazed-essential-zip-hoodie", image: "blazed_outfitters/1f44d7f5-070f-4282-b14f-614d76503ec4/Marine_blue_Zip_hoodie_mit_Mode.jpg" }],
};

function imageUrl(path: string) { return path.startsWith("/") ? path : `/api/sb-image?path=${encodeURIComponent(path)}`; }
function categoryFor(product: WooProduct): DuoCategory | null {
  const haystack = `${product.name} ${product.tags.map((tag) => `${tag.name} ${tag.slug}`).join(" ")}`.toLowerCase();
  if (/hoodie/.test(haystack)) return "hoodie";
  if (/pullover|crewneck|sweatshirt/.test(haystack)) return "pullover";
  if (/t-shirt|tshirt|shirt/.test(haystack)) return "tee";
  return null;
}

function ChoicePicker({ label, value, choices, onChange }: { label: string; value: string; choices: Choice[]; onChange: (slug: string) => void }) {
  const [open, setOpen] = useState(false);
  const selected = choices.find((choice) => choice.slug === value) ?? choices[0];
  return (
    <div className="relative min-w-0">
      <p className="mb-2 font-body text-[10px] uppercase tracking-[0.25em] text-ink3">{label}</p>
      <button type="button" onClick={() => setOpen((current) => !current)} aria-expanded={open} className="flex min-h-14 w-full items-center gap-3 border border-paper3 bg-paper2 px-3 text-left transition-colors hover:border-ink">
        {selected?.image ? <Image src={imageUrl(selected.image)} alt="" width={44} height={44} unoptimized className="h-11 w-11 shrink-0 rounded-sm bg-white object-contain p-1" /> : <span className="h-11 w-11 shrink-0 rounded-sm bg-paper3" />}
        <span className="min-w-0 flex-1 truncate font-body text-sm text-ink">{selected?.name ?? "Produkt auswählen"}</span>
        <span className="shrink-0 text-xs text-ink3">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-72 overflow-y-auto border border-paper3 bg-paper2 p-1 shadow-xl">
          {choices.map((choice) => (
            <button key={choice.slug} type="button" onClick={() => { onChange(choice.slug); setOpen(false); }} className={`flex w-full items-center gap-3 px-2 py-2 text-left transition-colors hover:bg-paper3 ${choice.slug === selected?.slug ? "bg-paper3" : ""}`}>
              <Image src={imageUrl(choice.image)} alt="" width={44} height={44} unoptimized className="h-11 w-11 shrink-0 rounded-sm bg-white object-contain p-1" />
              <span className="min-w-0 truncate font-body text-sm text-ink">{choice.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TeeDuoPage() {
  const router = useRouter();
  const { addToCart } = useCart();
  const [category, setCategory] = useState<DuoCategory>("tee");
  const [choices, setChoices] = useState<Record<DuoCategory, Choice[]>>(STARTER_CHOICES);
  const [loadingChoices, setLoadingChoices] = useState(true);
  const [first, setFirst] = useState({ slug: STARTER_CHOICES.tee[0].slug, size: "M" });
  const [second, setSecond] = useState({ slug: STARTER_CHOICES.tee[1].slug, size: "M" });
  const [added, setAdded] = useState(false);
  const categoryChoices = choices[category];
  const firstProduct = useMemo(() => categoryChoices.find((choice) => choice.slug === first.slug) ?? categoryChoices[0], [categoryChoices, first.slug]);
  const secondProduct = useMemo(() => categoryChoices.find((choice) => choice.slug === second.slug) ?? categoryChoices[1] ?? categoryChoices[0], [categoryChoices, second.slug]);

  useEffect(() => {
    fetch("/api/products?per_page=100&orderby=date&order=desc")
      .then((response) => response.json())
      .then((products: WooProduct[]) => {
        if (!Array.isArray(products)) return;
        const next: Record<DuoCategory, Choice[]> = { tee: [], pullover: [], hoodie: [] };
        for (const product of products) {
          if (product.stock_status === "outofstock") continue;
          const category = categoryFor(product);
          if (!category || !product.images[0]?.src) continue;
          next[category].push({ name: product.name.replace(/^(T-Shirt|Hoodie|Pullover)\s*-\s*/i, ""), slug: product.slug, image: product.images[0].src });
        }
        setChoices({
          tee: next.tee.length ? next.tee : STARTER_CHOICES.tee,
          pullover: next.pullover.length ? next.pullover : STARTER_CHOICES.pullover,
          hoodie: next.hoodie.length ? next.hoodie : STARTER_CHOICES.hoodie,
        });
      })
      .catch(() => undefined)
      .finally(() => setLoadingChoices(false));
  }, []);

  function changeCategory(nextCategory: DuoCategory) {
    const nextChoices = choices[nextCategory];
    setCategory(nextCategory);
    setFirst({ slug: nextChoices[0]?.slug ?? "", size: "M" });
    setSecond({ slug: nextChoices[1]?.slug ?? nextChoices[0]?.slug ?? "", size: "M" });
    setAdded(false);
  }

  function addBundle() {
    if (!firstProduct || !secondProduct) return;
    addToCart({
      id: -220026 - ["tee", "pullover", "hoodie"].indexOf(category),
      name: `Blazed ${CATEGORY_LABELS[category]}`,
      price: DUO_PRICES[category].toFixed(2),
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
              {firstProduct && <Image src={imageUrl(firstProduct.image)} alt={firstProduct.name} fill unoptimized sizes="(min-width: 1024px) 45vw, 100vw" className="object-contain p-8" priority />}
              {isBlackWeekActive() && <span className="absolute left-5 top-5 bg-[#c8f030] px-3 py-1 font-body text-[10px] uppercase tracking-[0.25em] text-ink">Black Week</span>}
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-paper3 p-3">
              {[firstProduct, secondProduct].filter(Boolean).map((product, index) => <div key={`${product.slug}-${index}`} className="relative aspect-square bg-white"><Image src={imageUrl(product.image)} alt={product.name} fill unoptimized sizes="20vw" className="object-contain p-2" /></div>)}
            </div>
          </section>

          <section className="bg-paper p-7 md:p-10">
            <p className="font-body text-[11px] uppercase tracking-[0.35em] text-sage">Choose your signal · Duo Day</p>
            <h1 className="mt-3 font-heading text-4xl leading-tight text-ink md:text-5xl">Build your Duo</h1>
            <p className="mt-4 font-body text-base leading-7 text-ink3">Wähle zwei Pieces aus der vollständigen verfügbaren Kategorie. Auch unterschiedliche Motive und Größen sind möglich.</p>
            <div className="mt-5 flex items-baseline gap-3"><span className="font-heading text-3xl text-ink">{DUO_PRICES[category].toFixed(2).replace(".", ",")} €</span><span className="font-body text-xs font-semibold uppercase tracking-widest text-sage">{CATEGORY_NOTES[category]}</span></div>
            <div className="mt-7 grid grid-cols-3 gap-2 border-y border-paper3 py-3">
              {(["tee", "pullover", "hoodie"] as DuoCategory[]).map((item) => <button key={item} type="button" onClick={() => changeCategory(item)} className={`px-2 py-3 font-body text-[10px] uppercase tracking-widest transition-colors ${category === item ? "bg-ink text-paper" : "bg-paper2 text-ink3 hover:bg-paper3"}`}>{CATEGORY_LABELS[item]}</button>)}
            </div>
            {loadingChoices && <p className="mt-4 font-body text-xs text-sage">Verfügbare Pieces werden geladen…</p>}
            {[{ label: "Piece 1", value: first, set: setFirst }, { label: "Piece 2", value: second, set: setSecond }].map(({ label, value, set }) => (
              <div key={label} className="mt-7 border-t border-paper3 pt-5"><div className="mt-2 grid gap-3 sm:grid-cols-[1fr_110px]"><ChoicePicker label={label} value={value.slug} choices={categoryChoices} onChange={(slug) => set({ ...value, slug })} /><select value={value.size} aria-label={`${label} Größe`} onChange={(event) => set({ ...value, size: event.target.value })} className="h-12 self-end border border-paper3 bg-paper2 px-3 font-body text-sm text-ink outline-none focus:border-ink">{SIZES.map((size) => <option key={size}>{size}</option>)}</select></div></div>
            ))}
            <button type="button" onClick={addBundle} disabled={!firstProduct || !secondProduct} className="mt-8 h-13 w-full bg-ink px-5 py-4 font-body text-xs uppercase tracking-[0.25em] text-paper transition-colors hover:bg-sage disabled:opacity-40">{added ? "Zum Warenkorb hinzugefügt" : `${CATEGORY_LABELS[category]} in den Warenkorb · ${DUO_PRICES[category].toFixed(2).replace(".", ",")} €`}</button>
            <p className="mt-4 font-body text-xs leading-5 text-ink3">Der Bundlepreis gilt als Black-Week-Angebot und kann nicht mit weiteren Rabattcodes kombiniert werden. Beide Größen werden beim Checkout und bei der Bestandsprüfung einzeln berücksichtigt.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
