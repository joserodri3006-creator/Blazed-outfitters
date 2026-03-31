import Link from "next/link";

export default function DankePage() {
  return (
    <main className="flex-1 bg-paper flex items-center justify-center px-6 py-24">
      <div className="max-w-md text-center">
        <p className="font-body text-[10px] tracking-[0.3em] uppercase text-sage mb-4">Bestellung bestätigt</p>
        <h1 className="font-heading text-[clamp(2.5rem,6vw,4rem)] text-ink leading-tight mb-6">
          Danke für<br />deine Bestellung.
        </h1>
        <p className="font-body text-sm text-ink3 leading-relaxed mb-10">
          Du erhältst gleich eine Bestätigungs-E-Mail. Wir bereiten deine Bestellung vor
          und melden uns sobald sie auf dem Weg ist.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center h-12 px-10 bg-ink text-paper font-body text-xs tracking-widest uppercase hover:bg-sage transition-colors"
        >
          Weiter shoppen
        </Link>
      </div>
    </main>
  );
}
