import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Seite nicht gefunden – Blazed Outfitters" },
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex-1 bg-ink flex items-center justify-center px-6 py-32 text-center">
      <div className="max-w-lg mx-auto">

        <p
          className="text-[clamp(8rem,25vw,16rem)] font-extrabold leading-none text-paper/5 select-none mb-0"
          style={{ fontFamily: "var(--font-col-heading)" }}
          aria-hidden="true"
        >
          404
        </p>

        <div className="-mt-8 relative z-10">
          <p className="font-body text-[10px] tracking-[0.4em] uppercase text-sage mb-4">
            Seite nicht gefunden
          </p>
          <h1
            className="text-[clamp(2rem,5vw,3.5rem)] font-extrabold text-paper leading-tight mb-4"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            Das Piece ist weg.
          </h1>
          <p className="font-body text-sm text-paper/50 leading-relaxed mb-10 max-w-sm mx-auto">
            Diese Seite existiert nicht oder wurde entfernt. Vielleicht findest du weiter unten, was du gesucht hast.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center h-12 px-10 bg-paper text-ink font-body text-xs tracking-[0.25em] uppercase hover:bg-sage hover:text-paper transition-colors"
            >
              Zum Shop →
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center h-12 px-10 border border-paper/25 text-paper font-body text-xs tracking-[0.25em] uppercase hover:border-paper transition-colors"
            >
              Startseite
            </Link>
          </div>

          <div className="mt-16 pt-10 border-t border-paper/10 flex flex-col sm:flex-row items-center justify-center gap-8">
            {[
              { label: "Kollektionen",  href: "/kollektionen" },
              { label: "Jasis.Drama",   href: "/kollektionen/jasis-drama" },
              { label: "Story",         href: "/story" },
              { label: "Kundenservice", href: "/kundenservice" },
            ].map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="font-body text-[10px] tracking-widest uppercase text-paper/35 hover:text-paper transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}
