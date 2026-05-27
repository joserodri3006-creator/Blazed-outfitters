const TRUST_ITEMS = [
  { icon: "🚚", label: "Kostenloser Versand in Deutschland" },
  { icon: "📦", label: "Lieferzeit: 4–7 Werktage" },
  { icon: "↩",  label: "30 Tage Rückgabe" },
  { icon: "🔒", label: "Sichere Zahlung" },
];

export default function TrustStrip({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={`py-3.5 px-6 border-y ${
        dark
          ? "bg-[#0f0e0c] border-paper/8"
          : "bg-paper2 border-paper3"
      }`}
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-5 sm:gap-10">
        {TRUST_ITEMS.map(({ icon, label }) => (
          <div key={label} className="flex items-center gap-2">
            <span className="text-sm leading-none" aria-hidden="true">
              {icon}
            </span>
            <span
              className={`font-body text-[10px] tracking-wider uppercase ${
                dark ? "text-paper/45" : "text-ink3"
              }`}
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
