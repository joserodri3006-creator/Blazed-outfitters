import LegalLayout from "@/app/components/LegalLayout";
import type { Metadata } from "next";
import shopConfig from "@/shop.config";
import { getPublishedReviews } from "@/lib/reviews";

const { seo } = shopConfig;

// Reviews are read at request time so a Supabase slowdown cannot fail the
// entire production build. The read helper still has its own short timeout.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: `Kundenbewertungen – ${shopConfig.name}` },
  description: "Ehrliche, verifizierte Bewertungen von Kundinnen und Kunden von Blazed Outfitters.",
  alternates: { canonical: `${seo.baseUrl}/bewertungen` },
};

function Stars({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`${value} von 5 Sternen`} className="text-tan tracking-wider">
      {"★".repeat(value)}
      <span className="opacity-30">{"★".repeat(5 - value)}</span>
    </span>
  );
}

export default async function Bewertungen() {
  const { average, count, distribution, reviews } = await getPublishedReviews();

  return (
    <LegalLayout title="Kundenbewertungen" subtitle="Ehrlich und verifiziert">
      {count === 0 ? (
        <div className="bg-paper2 px-8 py-10 rounded-sm text-center">
          <h2 className="font-heading text-2xl text-ink mb-3">Noch keine veröffentlichten Bewertungen</h2>
          <p className="font-body text-sm text-ink3 leading-relaxed max-w-md mx-auto">
            Nach jeder abgeschlossenen Bestellung laden wir alle Kundinnen und Kunden neutral ein, ihre Erfahrung zu bewerten.
            Bewertungen erscheinen hier erst nach ausdrücklicher Freigabe durch die Kundin oder den Kunden.
          </p>
        </div>
      ) : (
        <>
          <div className="bg-paper2 px-8 py-8 rounded-sm grid sm:grid-cols-[auto_1fr] gap-8 items-center">
            <div className="text-center">
              <p className="font-heading text-5xl text-ink">{String(average).replace(".", ",")}</p>
              <p className="mt-1"><Stars value={Math.round(average ?? 0)} /></p>
              <p className="font-body text-xs text-ink3 mt-2">
                {count < 5 ? "Noch wenige Bewertungen · " : ""}{count} verifizierte Bewertung{count === 1 ? "" : "en"}
              </p>
            </div>
            <ul className="space-y-1.5" aria-label="Verteilung der Bewertungen">
              {([5, 4, 3, 2, 1] as const).map((n) => (
                <li key={n} className="flex items-center gap-3 font-body text-xs text-ink3">
                  <span className="w-12">{n} Sterne</span>
                  <span className="flex-1 h-1.5 bg-paper rounded-full overflow-hidden">
                    <span className="block h-full bg-sage" style={{ width: `${(distribution[n] / count) * 100}%` }} />
                  </span>
                  <span className="w-6 text-right">{distribution[n]}</span>
                </li>
              ))}
            </ul>
          </div>

          <ul className="space-y-6">
            {reviews.map((r) => (
              <li key={r.id} className="bg-paper2 px-8 py-8 rounded-sm">
                <div className="flex flex-wrap items-center gap-3">
                  <Stars value={r.rating} />
                  <span className="font-body text-[10px] tracking-[0.2em] uppercase text-sage">
                    {r.is_verified ? "Verifizierte Bestellung" : "Kundenbewertung"}
                  </span>
                </div>
                {r.title && <h2 className="font-heading text-xl text-ink mt-3">{r.title}</h2>}
                <p className="font-body text-sm text-ink3 leading-relaxed mt-2 whitespace-pre-wrap">{r.body}</p>
                <p className="font-body text-xs text-ink3 mt-3">
                  {r.author_display_name}
                  {r.published_at ? ` · ${new Date(r.published_at).toLocaleDateString("de-DE", { month: "long", year: "numeric" })}` : ""}
                </p>
                {r.response_text && (
                  <div className="mt-4 border-l-2 border-sage pl-4">
                    <p className="font-body text-[10px] tracking-[0.2em] uppercase text-sage mb-1">Antwort von Blazed Outfitters</p>
                    <p className="font-body text-sm text-ink3 leading-relaxed whitespace-pre-wrap">{r.response_text}</p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="font-body text-xs text-ink3 text-center leading-relaxed">
        Alle Kundinnen und Kunden erhalten nach Abschluss ihrer Bestellung dieselbe neutrale Einladung.
        Wir bieten keine Belohnungen für Bewertungen und löschen keine kritischen Bewertungen.
      </p>
    </LegalLayout>
  );
}
