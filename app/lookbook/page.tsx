import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "Lookbook",
  description: "Das Blazed Outfitters Lookbook – Styling-Inspiration für minimalistischen Premium Streetwear-Style. Dark Aesthetic, Oversized Fits, kuratierte Outfits.",
  alternates: { canonical: "https://blazedoutfitters.com/lookbook" },
};

const EDITORIAL = [
  {
    src: "/photos/hero.jpg",
    alt: "Blazed Outfitters Spring 2026 hero look",
    label: "Spring 2026",
    span: "full",
    href: "/shop",
  },
  {
    src: "/photos/thumb1.jpg",
    alt: "Good Vibes street look",
    label: "Timeless",
    span: "half",
    href: "/shop?collection=timeless",
  },
  {
    src: "/photos/thumb2.jpg",
    alt: "City night look",
    label: "REDEFINED",
    span: "half",
    href: "/shop?collection=redefined",
  },
  {
    src: "/photos/editorial.jpg",
    alt: "Editorial portrait Blazed",
    label: "Editorial",
    span: "full",
    href: "/shop",
  },
  {
    src: "/photos/lb1.jpg",
    alt: "Blazed lookbook 1",
    label: "Community",
    span: "third",
    href: "/shop?collection=blazed-outfitters",
  },
  {
    src: "/photos/lb2.jpg",
    alt: "Blazed lookbook 2",
    label: "Oversized",
    span: "third",
    href: "/shop?collection=timeless",
  },
  {
    src: "/photos/lb3.jpg",
    alt: "Blazed lookbook 3",
    label: "Blazed Ritual",
    span: "third",
    href: "/shop?collection=4202025",
  },
  {
    src: "/photos/lb4.jpg",
    alt: "Blazed lookbook 4",
    label: "REDEFINED",
    span: "half",
    href: "/shop?collection=redefined",
  },
  {
    src: "/photos/lb5.jpg",
    alt: "Blazed lookbook 5",
    label: "Spring Drop",
    span: "half",
    href: "/shop",
  },
  {
    src: "/photos/thumb3.jpg",
    alt: "420 lifestyle street look",
    label: "Blazed Ritual",
    span: "full",
    href: "/shop?collection=4202025",
  },
];

function spanClass(span: string) {
  if (span === "full")  return "col-span-1 md:col-span-2 lg:col-span-3";
  if (span === "half")  return "col-span-1 md:col-span-1 lg:col-span-1 lg:[&:nth-last-child(2)]:col-span-1";
  if (span === "third") return "col-span-1 lg:col-span-1";
  return "col-span-1";
}

function aspectClass(span: string) {
  if (span === "full")  return "aspect-[16/7]";
  if (span === "half")  return "aspect-[3/4]";
  return "aspect-square";
}

export default function Lookbook() {
  return (
    <main className="flex-1 bg-ink">

      {/* Full-screen hero */}
      <div className="relative h-[90vh] overflow-hidden">
        <Image
          src="/photos/hero.jpg"
          alt="Blazed Outfitters Lookbook Spring Summer 2026"
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-ink/40" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-paper text-center px-6">
          <p className="font-body text-[10px] tracking-[0.4em] uppercase text-tan mb-5">
            Spring · Summer 2026
          </p>
          <h1 className="font-heading italic text-[clamp(4rem,12vw,10rem)] leading-none">
            Lookbook
          </h1>
          <div className="mt-10 w-px h-12 bg-paper/40" aria-hidden="true" />
        </div>
      </div>

      {/* Editorial grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1 bg-ink p-1">
        {EDITORIAL.map((item, i) => (
          <Link
            key={i}
            href={item.href}
            className={`relative group overflow-hidden bg-paper3 ${spanClass(item.span)} ${aspectClass(item.span)}`}
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes={
                item.span === "full"
                  ? "100vw"
                  : item.span === "half"
                  ? "(min-width: 768px) 50vw, 100vw"
                  : "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              }
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/55 transition-colors duration-500 flex flex-col items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-center px-6">
                <p className="font-heading italic text-[clamp(1.5rem,3vw,2.5rem)] text-paper leading-tight mb-3">
                  {item.label}
                </p>
                <span className="font-body text-[10px] tracking-[0.3em] uppercase text-paper/80 border-b border-paper/40 pb-0.5">
                  Shop ansehen →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Footer strip */}
      <div className="py-20 px-6 text-center">
        <p className="font-body text-[10px] tracking-[0.4em] uppercase text-tan mb-5">
          Blazed Outfitters · Frankfurt
        </p>
        <p className="font-heading italic text-[clamp(2rem,5vw,4rem)] text-paper leading-tight max-w-xl mx-auto">
          Wear your Mind.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center h-12 px-10 mt-8 bg-paper text-ink font-body text-xs tracking-[0.25em] uppercase hover:bg-sage hover:text-paper transition-colors"
        >
          Shop the Collection
        </Link>
      </div>

    </main>
  );
}
