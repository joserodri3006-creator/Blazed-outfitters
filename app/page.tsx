import Image from "next/image";
import Link from "next/link";
import NewsletterForm from "./components/NewsletterForm";
import { getProducts } from "@/lib/woocommerce";

const BRAND_VALUES = [
  { label: "Authentizität", body: "Wir sagen was wir meinen — und tragen was wir glauben." },
  { label: "Qualität", body: "Jedes Stück ist für die Straße gemacht, nicht für den Schrank." },
  { label: "Haltung", body: "Mode ohne Aussage ist Lärm. Wir bevorzugen Stille mit Kraft." },
  { label: "Community", body: "Blazed ist eine Bewegung, kein Label." },
];

const NAV_LINKS = {
  Shop: ["/shop/hoodies", "/shop/caps", "/shop/accessories"],
  Kollektionen: ["/kollektionen/spring-26", "/kollektionen/essentials", "/kollektionen/limited"],
  Service: ["/versand", "/retouren", "/kontakt", "/faq"],
};

/* ─── Page ───────────────────────────────────────────────────────────────── */

export default async function Home() {
  const products = await getProducts();

  return (
    <main className="flex-1">

      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] bg-paper2 flex flex-col items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 80%, #D5CCC0 0%, transparent 50%), radial-gradient(circle at 80% 20%, #B8A898 0%, transparent 50%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          {/* Copy */}
          <div className="flex-1 text-center lg:text-left">
            <p className="font-body text-xs tracking-[0.3em] uppercase text-ink3 mb-8">
              Frankfurt · Spring 2026
            </p>
            <h1 className="font-heading text-[clamp(3.5rem,10vw,8rem)] leading-[0.9] tracking-tight text-ink mb-10">
              Wear your
              <br />
              <em className="not-italic text-sage">Mind.</em>
            </h1>
            <p className="font-body text-base text-ink3 max-w-sm mx-auto lg:mx-0 leading-relaxed mb-12">
              Streetwear für Menschen mit Haltung.
              <br />
              Nicht laut — überzeugt.
            </p>
            <div className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center h-12 px-10 bg-ink text-paper font-body text-xs tracking-widest uppercase hover:bg-ink3 transition-colors"
              >
                Shop the Collection
              </Link>
              <Link
                href="/lookbook"
                className="inline-flex items-center justify-center h-12 px-10 border border-ink text-ink font-body text-xs tracking-widest uppercase hover:bg-paper3 transition-colors"
              >
                View Lookbook
              </Link>
            </div>
          </div>

          {/* Hero image collage */}
          <div className="flex-1 w-full max-w-lg lg:max-w-none">
            {/* Main image */}
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-paper3 mb-3">
              <Image
                src="/photos/hero.jpg"
                alt="Blazed Outfitters Spring 2026 main look"
                fill
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-cover"
                priority
              />
            </div>
            {/* Thumbnails */}
            <div className="grid grid-cols-3 gap-3">
              <div className="relative aspect-square overflow-hidden bg-paper3">
                <Image
                  src="/photos/thumb1.jpg"
                  alt="Blazed Outfitters look 1"
                  fill
                  sizes="(min-width: 1024px) 13vw, 30vw"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-square overflow-hidden bg-paper3">
                <Image
                  src="/photos/thumb2.jpg"
                  alt="Blazed Outfitters look 2"
                  fill
                  sizes="(min-width: 1024px) 13vw, 30vw"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-square overflow-hidden bg-paper3">
                <Image
                  src="/photos/thumb3.jpg"
                  alt="Blazed Outfitters look 3"
                  fill
                  sizes="(min-width: 1024px) 13vw, 30vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-ink3">
          <span className="font-body text-[10px] tracking-[0.25em] uppercase">Scroll</span>
          <div className="w-px h-10 bg-tan" aria-hidden="true" />
        </div>
      </section>

      {/* ── Product Grid ───────────────────────────────────────────────── */}
      <section className="bg-paper" style={{ padding: "80px 80px" }}>
        <div className="max-w-7xl mx-auto">
          <header className="flex items-end justify-between mb-10">
            <div>
              <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">
                Spring 2026
              </p>
              <h2 className="font-heading text-3xl text-ink">Die Kollektion</h2>
            </div>
            <Link
              href="/shop"
              className="hidden sm:inline-flex font-body text-xs tracking-widest uppercase text-ink3 hover:text-ink border-b border-ink3 pb-0.5 transition-colors"
            >
              Alle anzeigen
            </Link>
          </header>

          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p) => {
              const image = p.images[0];
              const category = p.categories[0];
              const soldOut = p.stock_status === "outofstock";

              return (
                <li key={p.id} className="border border-paper3">
                  <Link href={`/shop/${p.id}`} className="group block">
                    {/* Image */}
                    <div className="relative aspect-square bg-paper3 overflow-hidden">
                      {image ? (
                        <Image
                          src={image.src}
                          alt={image.alt || p.name}
                          fill
                          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                          className="object-contain group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-paper3" />
                      )}
                      {soldOut && (
                        <span className="absolute top-2 left-2 font-body text-[9px] tracking-widest uppercase px-2 py-0.5 bg-ink text-paper">
                          Sold Out
                        </span>
                      )}
                    </div>

                    {/* Meta */}
                    <div className="p-3">
                      {category && (
                        <p className="font-body text-[9px] tracking-widest uppercase text-tan mb-1">
                          {category.name}
                        </p>
                      )}
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-body text-xs text-ink group-hover:text-sage transition-colors truncate">
                          {p.name}
                        </p>
                        <p className="font-heading text-sm text-ink shrink-0">
                          {p.price ? `€${p.price}` : ""}
                        </p>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ── Editorial Split ────────────────────────────────────────────── */}
      <section className="bg-paper2 border-y border-paper3">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2">
          {/* Left: full-height image */}
          <div className="relative min-h-[60vh] md:min-h-[80vh] bg-paper3">
            <Image
              src="/photos/editorial.jpg"
              alt="Blazed Outfitters editorial portrait"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          {/* Right: copy */}
          <div className="flex flex-col justify-center px-10 py-16 md:py-24 lg:px-20">
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-6">
              Wer wir sind
            </p>
            <h2 className="font-heading text-[clamp(2rem,4vw,3.5rem)] leading-tight text-ink mb-8">
              Style over
              <br />
              Stereotypes
            </h2>

            <ul className="space-y-6 mb-12">
              {BRAND_VALUES.map((v) => (
                <li key={v.label} className="flex gap-4">
                  <span className="w-px bg-tan shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-body text-xs tracking-widest uppercase text-ink mb-1">
                      {v.label}
                    </p>
                    <p className="font-body text-sm text-ink3 leading-relaxed">{v.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <Link
              href="/story"
              className="self-start inline-flex items-center justify-center h-12 px-10 bg-ink text-paper font-body text-xs tracking-widest uppercase hover:bg-ink3 transition-colors"
            >
              Unsere Story
            </Link>
          </div>
        </div>
      </section>

      {/* ── Editorial Cards ────────────────────────────────────────────── */}
      <section className="bg-paper border-y border-paper3 py-20 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-12">
          {[
            {
              issue: "No. 01",
              title: "No Noise",
              excerpt: "Bewusster Ausdruck ohne Lautstärke. Kleidung die für sich selbst spricht.",
            },
            {
              issue: "No. 02",
              title: "Just Presence",
              excerpt: "Cannabis-Kultur modern interpretiert — ohne Klischees, ohne Provokation.",
            },
            {
              issue: "No. 03",
              title: "Community",
              excerpt: "Eine Bewegung von Menschen mit Haltung. Getragen aus Überzeugung.",
            },
          ].map((story) => (
            <article key={story.issue} className="group cursor-pointer">
              <div className="aspect-[3/4] bg-paper3 mb-6 overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-paper2 to-paper3 group-hover:scale-105 transition-transform duration-700" />
              </div>
              <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">
                {story.issue}
              </p>
              <h2 className="font-heading text-2xl text-ink mb-3 group-hover:text-sage transition-colors">
                {story.title}
              </h2>
              <p className="font-body text-sm text-ink3 leading-relaxed">{story.excerpt}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── Lookbook Grid ──────────────────────────────────────────────── */}
      <section className="bg-paper2 border-y border-paper3 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <header className="flex items-end justify-between mb-10">
            <div>
              <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">
                Spring 2026
              </p>
              <h2 className="font-heading text-3xl text-ink">Lookbook</h2>
            </div>
            <Link
              href="/lookbook"
              className="hidden sm:inline-flex font-body text-xs tracking-widest uppercase text-ink3 hover:text-ink border-b border-ink3 pb-0.5 transition-colors"
            >
              Alle ansehen
            </Link>
          </header>

          {/* Grid: lb1 large (col-span-2), lb2, lb3 | lb4 wide (col-span-2), lb5 */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {/* Row 1 */}
            <div className="relative col-span-2 md:col-span-2 aspect-[16/9] overflow-hidden bg-paper3">
              <Image
                src="/photos/lb1.jpg"
                alt="Lookbook – featured look"
                fill
                sizes="(min-width: 768px) 66vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-square overflow-hidden bg-paper3">
              <Image
                src="/photos/lb2.jpg"
                alt="Lookbook – look 2"
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover"
              />
            </div>

            {/* Row 2 */}
            <div className="relative aspect-square overflow-hidden bg-paper3">
              <Image
                src="/photos/lb3.jpg"
                alt="Lookbook – look 3"
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="relative col-span-2 md:col-span-2 aspect-[16/9] overflow-hidden bg-paper3">
              <Image
                src="/photos/lb4.jpg"
                alt="Lookbook – wide look"
                fill
                sizes="(min-width: 768px) 66vw, 100vw"
                className="object-cover"
              />
            </div>

            {/* Row 3 */}
            <div className="relative col-span-2 md:col-span-3 aspect-[21/9] overflow-hidden bg-paper3">
              <Image
                src="/photos/lb5.jpg"
                alt="Lookbook – panorama look"
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Philosophy Quote ───────────────────────────────────────────── */}
      <section className="bg-ink text-paper py-24 px-6 text-center">
        <p className="font-body text-xs tracking-[0.3em] uppercase text-tan mb-6">
          Our Philosophy
        </p>
        <blockquote className="font-heading text-[clamp(1.75rem,4vw,3rem)] max-w-3xl mx-auto leading-snug">
          "No noise. No excuses. Just presence."
        </blockquote>
      </section>

      {/* ── Newsletter ─────────────────────────────────────────────────── */}
      <section className="bg-ink text-paper border-t border-ink3/40 py-20 px-6">
        <div className="max-w-xl mx-auto text-center">
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-5">
            Exklusiv
          </p>
          <h2 className="font-heading text-[clamp(2rem,5vw,3.5rem)] mb-4">
            Join the inner circle.
          </h2>
          <p className="font-body text-sm text-ink3 mb-10">
            Neue Drops, 15% Rabatt auf erste Bestellung.
          </p>
          <NewsletterForm />
          <p className="font-body text-[10px] text-ink3 mt-5 tracking-wide">
            Kein Spam. Jederzeit abmeldbar.
          </p>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer className="bg-paper border-t border-paper3">
        <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-2 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <p className="font-heading text-2xl text-ink mb-4">Blazed Outfitters</p>
            <p className="font-body text-sm text-ink3 leading-relaxed max-w-xs">
              Streetwear für Menschen mit Haltung.
              <br />
              Frankfurt · seit 2024.
            </p>
          </div>

          {/* Shop */}
          <div>
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-5">Shop</p>
            <ul className="space-y-3">
              {["Hoodies", "Caps", "Accessories", "Sale"].map((item) => (
                <li key={item}>
                  <Link
                    href={`/shop/${item.toLowerCase()}`}
                    className="font-body text-sm text-ink3 hover:text-ink transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Brand */}
          <div>
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-5">Marke</p>
            <ul className="space-y-3">
              {["Story", "Lookbook", "Kollektionen", "Community"].map((item) => (
                <li key={item}>
                  <Link
                    href={`/${item.toLowerCase()}`}
                    className="font-body text-sm text-ink3 hover:text-ink transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Service */}
          <div>
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-5">Service</p>
            <ul className="space-y-3">
              {[
                { label: "Versand & Rückgabe", href: "/versand" },
                { label: "Kontakt", href: "/kontakt" },
                { label: "FAQ", href: "/faq" },
                { label: "Datenschutz", href: "/datenschutz" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="font-body text-sm text-ink3 hover:text-ink transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-paper3">
          <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="font-body text-xs text-ink3">
              © 2026 Blazed Outfitters. Alle Rechte vorbehalten.
            </p>
            <div className="flex items-center gap-6">
              {[
                {
                  label: "Instagram",
                  href: "https://instagram.com/blazedoutfitters",
                  icon: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
                    </svg>
                  ),
                },
                {
                  label: "TikTok",
                  href: "https://tiktok.com/@blazedoutfitters",
                  icon: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.77a4.85 4.85 0 0 1-1.01-.08z" />
                    </svg>
                  ),
                },
                {
                  label: "Pinterest",
                  href: "https://pinterest.com/blazedoutfitters",
                  icon: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 2C6.48 2 2 6.48 2 12c0 4.24 2.65 7.86 6.39 9.29-.09-.78-.17-1.98.04-2.83.18-.77 1.23-5.22 1.23-5.22s-.31-.63-.31-1.56c0-1.46.85-2.55 1.9-2.55.9 0 1.33.67 1.33 1.48 0 .9-.58 2.25-.87 3.5-.25 1.05.52 1.9 1.54 1.9 1.84 0 3.08-2.37 3.08-5.18 0-2.14-1.44-3.75-4.05-3.75-2.95 0-4.78 2.21-4.78 4.67 0 .85.24 1.44.62 1.9.17.2.2.28.14.51-.04.17-.15.57-.19.73-.06.24-.24.32-.44.23-1.24-.51-1.82-1.87-1.82-3.4 0-2.52 2.12-5.55 6.32-5.55 3.38 0 5.61 2.45 5.61 5.09 0 3.49-1.94 6.1-4.79 6.1-.96 0-1.86-.52-2.17-1.1l-.62 2.38c-.22.86-.82 1.94-1.23 2.59.93.28 1.91.43 2.93.43 5.52 0 10-4.48 10-10S17.52 2 12 2z" />
                    </svg>
                  ),
                },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="text-ink3 hover:text-ink transition-colors"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>

    </main>
  );
}
