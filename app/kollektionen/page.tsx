import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "Kollektionen",
  description: "Entdecke alle Kollektionen von Blazed Outfitters – kuratierte Premium Streetwear im minimalistischen Dark-Aesthetic-Stil. Oversized Hoodies, Jacken & T-Shirts.",
  alternates: { canonical: "https://blazedoutfitters.com/kollektionen" },
};

const COLLECTIONS = [
  {
    slug: "timeless",
    name: "TIMELESS",
    description: "Zeitlose Stücke für jeden Tag.",
    photo: "/photos/hero.jpg",
    href: "/shop?collection=timeless",
  },
  {
    slug: "redefined",
    name: "REDEFINED",
    description: "Cannabis-Kultur neu interpretiert.",
    photo: "/photos/editorial.jpg",
    href: "/shop?collection=redefined",
  },
  {
    slug: "ritual",
    name: "BLAZED RITUAL",
    description: "420 — mehr als eine Zahl.",
    photo: "/photos/lb3.jpg",
    href: "/shop?collection=4202025",
  },
  {
    slug: "community",
    name: "COMMUNITY",
    description: "Designed by the Blazed Family.",
    photo: "/photos/lb1.jpg",
    href: "/shop?collection=blazed-outfitters",
  },
];

export default function Kollektionen() {
  return (
    <main className="flex-1 bg-paper">

      {/* Hero */}
      <div className="bg-ink text-paper py-20 px-6 text-center">
        <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-4">
          Spring · Summer 2026
        </p>
        <h1 className="font-heading italic text-[clamp(3rem,6vw,5rem)] leading-tight">
          Kollektionen
        </h1>
        <p className="font-body text-sm text-tan mt-4 tracking-wide">
          Jede Kollektion erzählt ein Kapitel unserer Geschichte.
        </p>
        <p className="font-heading italic text-paper/40 text-xl mt-5">
          Stay Blazed. Stay Low.
        </p>
      </div>

      {/* 2×2 Collection grid */}
      <div className="grid grid-cols-1 md:grid-cols-2">
        {COLLECTIONS.map((col) => (
          <Link
            key={col.slug}
            href={col.href}
            className="relative group block aspect-[4/5] overflow-hidden bg-ink"
          >
            {/* Background image */}
            <Image
              src={col.photo}
              alt={col.name}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />

            {/* Overlay */}
            <div className="absolute inset-0 bg-ink/50 group-hover:bg-ink/65 transition-colors duration-500" />

            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-10">
              <p className="font-body text-[9px] tracking-[0.35em] uppercase text-tan/80 mb-3">
                Kollektion
              </p>
              <h2 className="font-heading italic text-[clamp(2rem,4vw,3.5rem)] text-paper leading-none mb-3">
                {col.name}
              </h2>
              <p className="font-body text-sm text-paper/70 leading-relaxed mb-6 max-w-[280px]">
                {col.description}
              </p>
              <span className="inline-flex items-center font-body text-[10px] tracking-[0.25em] uppercase text-paper border-b border-paper/40 pb-0.5 w-fit group-hover:border-paper transition-colors">
                Entdecken →
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Brand strip */}
      <div className="bg-ink text-paper py-16 px-6 text-center">
        <blockquote className="font-heading italic text-[clamp(1.5rem,3vw,2.5rem)] max-w-2xl mx-auto leading-snug text-paper/90">
          "No noise. No excuses. Just presence."
        </blockquote>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center h-12 px-10 mt-8 border border-paper/40 text-paper font-body text-xs tracking-[0.25em] uppercase hover:bg-paper hover:text-ink transition-colors"
        >
          Alle Produkte ansehen
        </Link>
      </div>

    </main>
  );
}
