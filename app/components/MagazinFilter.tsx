'use client';

import { useState } from "react";
import Link from "next/link";
import { type Article, type ArticleCategory, CATEGORY_STYLES, formatDate } from "@/lib/magazin";

const ALL = "Alle";
const CATEGORIES: (typeof ALL | ArticleCategory)[] = ["Alle", "Lifestyle", "Mode", "Grow", "Community"];

export default function MagazinFilter({ articles }: { articles: Article[] }) {
  const [active, setActive] = useState<typeof ALL | ArticleCategory>(ALL);

  const filtered = active === ALL ? articles : articles.filter((a) => a.category === active);
  const [featured, ...rest] = active === ALL ? filtered : [];
  const grid = active === ALL ? rest : filtered;

  return (
    <div className="bg-ink text-paper">

      {/* ── Category Filter ─────────────────────────────────────────────── */}
      <div className="border-b border-paper/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center gap-1 flex-wrap">
          <span
            className="text-[9px] tracking-[0.4em] uppercase text-paper/30 mr-4"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Filter:
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={`px-4 py-1.5 font-body text-[10px] tracking-[0.25em] uppercase transition-colors ${
                active === cat
                  ? "bg-paper text-ink"
                  : "text-paper/40 hover:text-paper border border-paper/15 hover:border-paper/40"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">

        {filtered.length === 0 && (
          <p className="font-body text-sm text-paper/30 text-center py-20">
            Keine Artikel in dieser Kategorie.
          </p>
        )}

        {/* ── Featured Article (Alle only) ──────────────────────────────── */}
        {featured && (
          <Link
            href={`/magazin/${featured.slug}`}
            className="group block border border-paper/10 hover:border-paper/25 transition-colors mb-3"
          >
            <div className="grid md:grid-cols-2">
              {/* Text side */}
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-6">
                  <span
                    className={`px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${CATEGORY_STYLES[featured.category]}`}
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    {featured.category}
                  </span>
                  <span className="font-body text-[9px] text-paper/25 tracking-widest uppercase">
                    Featured
                  </span>
                </div>
                <h2
                  className="text-[clamp(1.75rem,3.5vw,3rem)] font-extrabold text-paper leading-tight mb-4"
                  style={{ fontFamily: "var(--font-col-heading)" }}
                >
                  {featured.title}
                </h2>
                <p className="font-body text-sm text-paper/55 leading-relaxed mb-8 max-w-md">
                  {featured.teaser}
                </p>
                <div className="flex items-center gap-6">
                  <span
                    className="font-body text-[10px] text-paper/30 tracking-widest uppercase"
                  >
                    {formatDate(featured.date)} · {featured.readingTime} Min.
                  </span>
                  <span
                    className="inline-flex items-center gap-1 text-[10px] tracking-[0.25em] uppercase text-paper border-b border-paper/30 pb-0.5 group-hover:border-paper transition-colors"
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    Lesen →
                  </span>
                </div>
              </div>
              {/* Visual side */}
              <div className="hidden md:flex items-center justify-center p-12 bg-paper/3 border-l border-paper/10">
                <div
                  className="text-[clamp(5rem,12vw,10rem)] font-extrabold leading-none text-paper/5 select-none"
                  style={{ fontFamily: "var(--font-col-heading)" }}
                  aria-hidden="true"
                >
                  {featured.category}
                </div>
              </div>
            </div>
          </Link>
        )}

        {/* ── Article Grid ───────────────────────────────────────────────── */}
        {grid.length > 0 && (
          <div className="grid md:grid-cols-2 gap-3">
            {grid.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

function ArticleCard({ article }: { article: Article }) {
  return (
    <Link
      href={`/magazin/${article.slug}`}
      className="group block border border-paper/10 hover:border-paper/30 transition-colors p-6 md:p-8"
    >
      <div className="flex items-center gap-3 mb-4">
        <span
          className={`px-2.5 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${CATEGORY_STYLES[article.category]}`}
          style={{ fontFamily: "var(--font-col-body)" }}
        >
          {article.category}
        </span>
      </div>
      <h2
        className="text-lg font-bold text-paper leading-snug mb-3 group-hover:text-paper/80 transition-colors"
        style={{ fontFamily: "var(--font-col-heading)" }}
      >
        {article.title}
      </h2>
      <p className="font-body text-sm text-paper/50 leading-relaxed mb-6 line-clamp-2">
        {article.teaser}
      </p>
      <div className="flex items-center justify-between">
        <span className="font-body text-[10px] text-paper/25 tracking-widest uppercase">
          {formatDate(article.date)} · {article.readingTime} Min.
        </span>
        <span
          className="text-[10px] tracking-[0.25em] uppercase text-paper/40 group-hover:text-paper border-b border-transparent group-hover:border-paper/50 pb-0.5 transition-colors"
          style={{ fontFamily: "var(--font-col-body)" }}
        >
          Lesen →
        </span>
      </div>
    </Link>
  );
}
