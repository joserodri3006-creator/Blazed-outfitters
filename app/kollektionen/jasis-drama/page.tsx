import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getProductsByTag, getProductBySlug, type WooProduct } from "@/lib/woocommerce";

const ACCENT = "#C4956A";
const FALLBACK_SLUG = "hood-queen-t-shirt-jasis-drama-collab-blazed-outfitters";

export const metadata: Metadata = {
  title: { absolute: "Jasis.drama × Blazed Outfitters — Feature Kollektion" },
  description:
    "Creator-Kollaboration mit der Frankfurter Künstlerin Jasis.drama. Designs, die zwischen Identität, Haltung und Selbstausdruck navigieren. Limitierte Pieces.",
  alternates: { canonical: "https://blazedoutfitters.com/kollektionen/jasis-drama" },
  openGraph: {
    type: "website",
    url: "https://blazedoutfitters.com/kollektionen/jasis-drama",
    title: "Jasis.drama × Blazed Outfitters — Feature Kollektion",
    description:
      "Creator-Kollaboration mit der Frankfurter Künstlerin Jasis.drama. Limitierte Pieces mit Haltung.",
    images: [{ url: "https://blazedoutfitters.com/photos/jasis-drama-2.jpg", alt: "Jasis.drama × Blazed Outfitters" }],
  },
};

export default async function JasisDramaPage() {
  // Fetch products: "jasis-drama" tag → "jasis" tag → manual fallback slug
  let products: WooProduct[] = await getProductsByTag("jasis-drama").catch(() => []);

  if (products.length === 0) {
    products = await getProductsByTag("jasis").catch(() => []);
  }

  if (products.length === 0) {
    const detail = await getProductBySlug(FALLBACK_SLUG).catch(() => null);
    if (detail) {
      products = [
        {
          id: detail.id,
          name: detail.name,
          slug: detail.slug,
          price: detail.price,
          regular_price: detail.regular_price,
          sale_price: detail.sale_price,
          images: detail.images,
          categories: detail.categories,
          tags: detail.tags,
          attributes: detail.attributes.map((a) => ({
            id: a.id,
            name: a.name,
            options: a.options,
          })),
          stock_status: detail.stock_status,
          stock_quantity: null,
        },
      ];
    }
  }

  return (
    <main className="flex-1 bg-[#0c0b09] text-paper">

      {/* ── Hero — hoodie background shot ─────────────────────────────────── */}
      <section className="relative min-h-screen flex items-end overflow-hidden">
        <Image
          src="/photos/jasis-drama-2.jpg"
          alt="Jasis.drama × Blazed Outfitters — Hoodie Editorial"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
          unoptimized
        />
        {/* Gradient: dark from left, less dark top */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0c0b09]/95 via-[#0c0b09]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0b09]/50 via-transparent to-[#0c0b09]/30" />

        <div className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-20 md:pb-28">
          {/* Badge */}
          <span
            className="inline-block px-3 py-1 text-[9px] tracking-[0.35em] uppercase font-bold mb-8 border"
            style={{
              fontFamily: "var(--font-col-body)",
              color: ACCENT,
              borderColor: `${ACCENT}50`,
              backgroundColor: `${ACCENT}10`,
            }}
          >
            Feature Kollektion
          </span>

          {/* Heading */}
          <h1
            className="text-[clamp(4.5rem,14vw,10rem)] leading-[0.85] font-extrabold text-paper mb-6"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            JASIS<span style={{ color: ACCENT }}>.</span>
            <br />
            DRAMA
          </h1>

          {/* Sub-labels */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-8 mt-6">
            <p
              className="text-sm text-paper/55 italic"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              Designs by Jasis.drama
            </p>
            <span className="hidden sm:block w-px h-4 bg-paper/15" aria-hidden />
            <p
              className="uppercase tracking-[0.25em] text-paper/35"
              style={{ fontFamily: "var(--font-col-body)", fontSize: "0.65rem" }}
            >
              A Blazed Outfitters Collab
            </p>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <span className="font-body text-[9px] tracking-[0.3em] uppercase text-paper/20">Scroll</span>
          <div className="w-px h-10 bg-paper/15" aria-hidden />
        </div>
      </section>

      {/* ── Story + model photo ────────────────────────────────────────────── */}
      <section className="border-t" style={{ borderColor: `${ACCENT}20` }}>
        <div className="max-w-7xl mx-auto grid md:grid-cols-2">

          {/* Text */}
          <div className="flex flex-col justify-center px-8 py-20 md:py-28 lg:px-16">
            <p
              className="text-[9px] tracking-[0.45em] uppercase mb-10"
              style={{ fontFamily: "var(--font-col-body)", color: `${ACCENT}80` }}
            >
              Die Geschichte
            </p>

            <p
              className="text-paper/90 leading-relaxed mb-8"
              style={{
                fontFamily: "var(--font-col-heading)",
                fontSize: "clamp(1.25rem,2.5vw,1.75rem)",
              }}
            >
              Jasmin ist nicht einfach ein Name. Jasis.drama ist eine Entscheidung — ein
              Selbstverständnis, das aus Jahren des Experimentierens mit Farbe, Form und
              Haltung entstanden ist.
            </p>

            <p
              className="text-base text-paper/55 leading-relaxed mb-10"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              Als Frankfurterin versteht sie, was es bedeutet, in einer Stadt zu leben, die
              alles auf einmal ist: rau und elegant, underground und obendrauf. Diese Energie
              fließt in jedes ihrer Designs.
            </p>

            {/* Pull quote */}
            <blockquote
              className="border-l-4 pl-6 py-2 mb-10"
              style={{ borderColor: ACCENT }}
            >
              <p
                className="text-xl leading-snug font-semibold"
                style={{ fontFamily: "var(--font-col-heading)", color: ACCENT }}
              >
                "Kleidung braucht keine Erklärung, wenn sie eine eigene Sprache spricht."
              </p>
            </blockquote>

            <p
              className="text-base text-paper/55 leading-relaxed"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              Die Kollaboration mit Blazed Outfitters war keine Geschäftsentscheidung. Es war
              eine Überzeugung: dass Mode und Identität keine Kompromisse kennen — und dass
              echte Kollaborationen aus gegenseitigem Vertrauen entstehen, nicht aus Verträgen.
            </p>
          </div>

          {/* Model photo — t-shirt shot */}
          <div className="relative min-h-[70vh] md:min-h-auto">
            <Image
              src="/photos/jasis-drama-1.jpg"
              alt="Jasis.drama Hood Queen T-Shirt — Blazed Outfitters Collab"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-top"
              unoptimized
            />
          </div>
        </div>
      </section>

      {/* ── Products ──────────────────────────────────────────────────────── */}
      <section className="border-t py-16 px-6" style={{ borderColor: `${ACCENT}15` }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p
                className="text-[9px] tracking-[0.4em] uppercase mb-2"
                style={{ fontFamily: "var(--font-col-body)", color: `${ACCENT}80` }}
              >
                Jasis.drama × Blazed Outfitters
              </p>
              <h2
                className="text-[clamp(2rem,4vw,3rem)] font-bold text-paper leading-none"
                style={{ fontFamily: "var(--font-col-heading)" }}
              >
                Die Pieces
              </h2>
            </div>
            {products.length > 0 && (
              <p className="font-body text-xs" style={{ color: `${ACCENT}60` }}>
                {products.length} {products.length === 1 ? "Piece" : "Pieces"}
              </p>
            )}
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
              {products.map((product) => (
                <Link key={product.slug} href={`/shop/${product.slug}`} className="group block">
                  <div
                    className="relative aspect-square overflow-hidden mb-3 bg-paper/5"
                    style={{
                      clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)",
                    }}
                  >
                    {product.images[0]?.src ? (
                      <Image
                        src={product.images[0].src}
                        alt={product.images[0].alt || product.name}
                        fill
                        unoptimized
                        sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-paper/10 text-4xl">–</div>
                    )}
                    {product.stock_status === "outofstock" && (
                      <div className="absolute inset-0 bg-ink/60 flex items-center justify-center">
                        <span className="font-body text-[10px] tracking-widest uppercase text-paper/60">
                          Ausverkauft
                        </span>
                      </div>
                    )}
                    <div
                      className="absolute top-0 right-0 w-3.5 h-3.5 pointer-events-none"
                      style={{ backgroundColor: ACCENT, clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
                    />
                  </div>
                  <p className="font-body text-[9px] tracking-[0.4em] uppercase text-paper/35 mb-1">
                    {product.categories[0]?.name ?? "Jasis.drama Collab"}
                  </p>
                  <p
                    className="text-sm text-paper leading-snug mb-1"
                    style={{ fontFamily: "var(--font-col-heading)" }}
                  >
                    {product.name}
                  </p>
                  <p className="font-body text-sm font-semibold" style={{ color: ACCENT }}>
                    {product.price ? `€${product.price}` : "—"}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="border py-24 text-center" style={{ borderColor: `${ACCENT}20` }}>
              <p
                className="text-[9px] tracking-[0.4em] uppercase mb-4"
                style={{ fontFamily: "var(--font-col-body)", color: `${ACCENT}40` }}
              >
                Bald verfügbar
              </p>
              <p
                className="text-3xl font-bold text-paper/20"
                style={{ fontFamily: "var(--font-col-heading)" }}
              >
                Produkte folgen in Kürze
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ── Creator info ──────────────────────────────────────────────────── */}
      <section className="border-t py-20 px-6" style={{ borderColor: `${ACCENT}15` }}>
        <div className="max-w-7xl mx-auto">
          <p
            className="text-[9px] tracking-[0.45em] uppercase mb-12"
            style={{ fontFamily: "var(--font-col-body)", color: `${ACCENT}80` }}
          >
            Über die Creatorin
          </p>

          <div className="grid md:grid-cols-2 gap-12 md:gap-20 items-center">
            {/* Text */}
            <div className="border-l-4 pl-8" style={{ borderColor: ACCENT }}>
              <p
                className="text-[clamp(2rem,4vw,3rem)] font-extrabold text-paper mb-5 leading-none"
                style={{ fontFamily: "var(--font-col-heading)" }}
              >
                Jasis.drama
              </p>
              <p
                className="text-sm text-paper/50 mb-6 leading-relaxed"
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                Jasmin ist Illustratorin, Designerin und Creatorin aus Frankfurt. Unter dem
                Namen Jasis.drama schafft sie Welten, in denen Selbstausdruck und Subkultur
                aufeinanderprallen — emotional, ehrlich und immer mit Haltung.
              </p>
              <a
                href="https://instagram.com/jasis.drama"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-body text-[10px] tracking-widest uppercase border-b pb-0.5 transition-opacity hover:opacity-70"
                style={{ color: ACCENT, borderColor: `${ACCENT}40` }}
              >
                @jasis.drama →
              </a>
            </div>

            {/* Logo card */}
            <div className="bg-[#f5f2ec] p-8 md:p-10 flex items-center justify-center">
              <Image
                src="/photos/jasis-drama-logo.png"
                alt="Jasis.drama Logo"
                width={480}
                height={220}
                className="w-full max-w-sm object-contain"
                unoptimized
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA — Deine eigene Kollektion? ────────────────────────────────── */}
      <section
        className="border-t py-20 px-6"
        style={{ borderColor: `${ACCENT}15`, background: `${ACCENT}06` }}
      >
        <div className="max-w-2xl mx-auto text-center">
          <p
            className="text-[9px] tracking-[0.45em] uppercase mb-6"
            style={{ fontFamily: "var(--font-col-body)", color: `${ACCENT}70` }}
          >
            Creator Kollaborationen
          </p>
          <h2
            className="text-[clamp(2rem,4vw,3rem)] font-extrabold text-paper mb-6 leading-tight"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            Deine eigene Kollektion?
          </h2>
          <p
            className="text-sm text-paper/50 leading-relaxed mb-10 max-w-sm mx-auto"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Wir arbeiten mit ausgewählten Kreativen und Künstler:innen zusammen. Wenn du
            deine eigene Kollektion auf den Markt bringen willst — meld dich.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/zusammenarbeit"
              className="inline-flex items-center justify-center h-12 px-10 font-body text-xs tracking-[0.25em] uppercase transition-opacity hover:opacity-85 text-ink"
              style={{ backgroundColor: ACCENT }}
            >
              Zusammenarbeit anfragen →
            </Link>
            <Link
              href="/kollektionen"
              className="inline-flex items-center justify-center h-12 px-10 border border-paper/20 text-paper/60 font-body text-xs tracking-[0.25em] uppercase hover:border-paper/50 hover:text-paper transition-colors"
            >
              ← Alle Kollektionen
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
