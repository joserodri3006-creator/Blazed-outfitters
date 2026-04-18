import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ARTICLES,
  getArticle,
  getRelated,
  getWpPost,
  CATEGORY_STYLES,
  formatDate,
} from "@/lib/magazin";
import { ARTICLE_CONTENT } from "@/lib/magazin-content";
import ShareButtons from "@/app/components/ShareButtons";

type Props = { params: Promise<{ slug: string }> };

const ARTICLE_CTA: Record<string, { label: string; href: string }> = {
  Lifestyle: { label: "Shop the Drop",             href: "/shop" },
  Mode:      { label: "Unsere Kollektionen",        href: "/kollektionen" },
  Grow:      { label: "Shop the Drop",             href: "/shop" },
  Community: { label: "Community Collection",       href: "https://droplane.eu/blazed-outfitters/" },
};

/* ── Static params ──────────────────────────────────────────────────── */
export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

/* ── Metadata ───────────────────────────────────────────────────────── */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};

  // Only hit WP API if we don't have a static featured image already
  const hasStaticContent = Boolean(ARTICLE_CONTENT[slug]);
  const wpPost = hasStaticContent ? null : await getWpPost(article.wpSlug);

  const description = (article.seoDescription ?? article.teaser).slice(0, 155);
  const imageUrl = wpPost?._embedded?.["wp:featuredmedia"]?.[0]?.source_url;

  return {
    title: { absolute: `${article.title} – Blazed Outfitters Magazin` },
    description,
    alternates: { canonical: `https://blazedoutfitters.com/magazin/${slug}` },
    openGraph: {
      type: "article",
      url: `https://blazedoutfitters.com/magazin/${slug}`,
      title: article.title,
      description,
      publishedTime: article.date,
      ...(imageUrl ? { images: [{ url: imageUrl, alt: article.title }] } : {}),
    },
  };
}

/* ── Page ───────────────────────────────────────────────────────────── */
export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  // Static content takes priority over WP API (faster + no external dependency)
  const staticContent = ARTICLE_CONTENT[slug] ?? null;
  const [wpPost, related] = await Promise.all([
    staticContent ? Promise.resolve(null) : getWpPost(article.wpSlug),
    Promise.resolve(getRelated(slug, article.category)),
  ]);

  const featuredImage = wpPost?._embedded?.["wp:featuredmedia"]?.[0];
  const content = staticContent ?? wpPost?.content.rendered ?? null;
  const cta = ARTICLE_CTA[article.category];

  /* ── JSON-LD ──────────────────────────────────────────────────────── */
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.seoDescription ?? article.teaser,
    datePublished: article.date,
    author: { "@type": "Organization", name: "Blazed Outfitters" },
    publisher: {
      "@type": "Organization",
      name: "Blazed Outfitters",
      url: "https://blazedoutfitters.com",
    },
    url: `https://blazedoutfitters.com/magazin/${slug}`,
    ...(featuredImage ? { image: featuredImage.source_url } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="flex-1 bg-ink text-paper">

        {/* ── Article Header ────────────────────────────────────────────── */}
        <header className="max-w-3xl mx-auto px-6 pt-20 pb-12">
          <div className="flex items-center gap-4 mb-8">
            <Link
              href="/magazin"
              className="font-body text-[10px] tracking-[0.3em] uppercase text-paper/30 hover:text-paper transition-colors"
            >
              ← Magazin
            </Link>
            <span className="text-paper/15">|</span>
            <span
              className={`px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${CATEGORY_STYLES[article.category]}`}
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              {article.category}
            </span>
          </div>

          <h1
            className="text-[clamp(2.5rem,6vw,5rem)] font-extrabold text-paper leading-tight mb-8"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            {article.title}
          </h1>

          <p className="font-body text-sm text-paper/40 tracking-widest uppercase">
            {formatDate(article.date)} &nbsp;·&nbsp; {article.readingTime} Min. Lesezeit
          </p>
        </header>

        {/* ── Featured Image ────────────────────────────────────────────── */}
        {featuredImage && (
          <figure className="max-w-5xl mx-auto px-6 mb-12">
            <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16/9" }}>
              <Image
                src={featuredImage.source_url}
                alt={featuredImage.alt_text || article.title}
                fill
                priority
                sizes="(min-width: 1024px) 960px, 100vw"
                className="object-cover"
              />
            </div>
          </figure>
        )}

        {/* ── Article Body ──────────────────────────────────────────────── */}
        <div className="max-w-2xl mx-auto px-6 pb-16">
          {content ? (
            <div
              className="article-body"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          ) : (
            /* Fallback if WP is unreachable */
            <div className="article-body">
              <p>{article.teaser}</p>
              <p className="text-paper/30 text-sm mt-8 italic">
                Der vollständige Artikel ist vorübergehend nicht verfügbar.
              </p>
            </div>
          )}

          {/* ── Divider ─────────────────────────────────────────────────── */}
          <div className="border-t border-paper/10 my-12" />

          {/* ── Share ───────────────────────────────────────────────────── */}
          <ShareButtons title={article.title} />
        </div>

        {/* ── CTA Block ─────────────────────────────────────────────────── */}
        <section className="border-t border-paper/10 py-16 px-6">
          <div className="max-w-2xl mx-auto text-center">
            <p
              className="text-[9px] tracking-[0.5em] uppercase text-paper/25 mb-6"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              Blazed Outfitters
            </p>
            <h2
              className="text-[clamp(1.75rem,4vw,3rem)] font-extrabold text-paper mb-8 leading-tight"
              style={{ fontFamily: "var(--font-col-heading)" }}
            >
              Style trifft Haltung.
            </h2>
            <Link
              href={cta.href}
              {...(cta.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="inline-flex items-center justify-center h-13 px-10 bg-paper text-ink font-body text-xs tracking-[0.3em] uppercase hover:bg-sage hover:text-paper transition-colors"
            >
              {cta.label} →
            </Link>
          </div>
        </section>

        {/* ── Related Articles ──────────────────────────────────────────── */}
        {related.length > 0 && (
          <section className="border-t border-paper/10 py-16 px-6">
            <div className="max-w-5xl mx-auto">
              <p
                className="text-[9px] tracking-[0.5em] uppercase text-paper/25 mb-10"
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                Mehr aus {article.category}
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                {related.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/magazin/${rel.slug}`}
                    className="group block border border-paper/10 hover:border-paper/30 transition-colors p-6"
                  >
                    <span
                      className={`inline-block px-2.5 py-1 text-[9px] tracking-[0.3em] uppercase font-bold mb-4 ${CATEGORY_STYLES[rel.category]}`}
                      style={{ fontFamily: "var(--font-col-body)" }}
                    >
                      {rel.category}
                    </span>
                    <h3
                      className="text-lg font-bold text-paper leading-snug mb-3 group-hover:text-paper/80 transition-colors"
                      style={{ fontFamily: "var(--font-col-heading)" }}
                    >
                      {rel.title}
                    </h3>
                    <p className="font-body text-sm text-paper/45 leading-relaxed mb-4 line-clamp-2">
                      {rel.teaser}
                    </p>
                    <span
                      className="font-body text-[10px] tracking-[0.25em] uppercase text-paper/35 group-hover:text-paper border-b border-transparent group-hover:border-paper/40 pb-0.5 transition-colors"
                    >
                      Lesen →
                    </span>
                  </Link>
                ))}
              </div>

              <div className="mt-10 text-center">
                <Link
                  href="/magazin"
                  className="inline-flex items-center justify-center h-11 px-10 border border-paper/20 text-paper/60 font-body text-xs tracking-[0.25em] uppercase hover:border-paper hover:text-paper transition-colors"
                >
                  ← Alle Artikel
                </Link>
              </div>
            </div>
          </section>
        )}

      </main>
    </>
  );
}
