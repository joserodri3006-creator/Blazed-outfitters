import LegalLayout from "@/app/components/LegalLayout";
import type { Metadata } from "next";
import shopConfig from "@/shop.config";

const { contact, shipping, seo } = shopConfig;

export const metadata: Metadata = {
  title: { absolute: `Kundenservice – ${shopConfig.name} | Versand, Retoure & Kontakt` },
  description: `Kostenloser Versand in DE, ${shipping.returnDays} Tage Rückgabe. Antwort innerhalb 24h.`,
  alternates: { canonical: `${seo.baseUrl}/kundenservice` },
};

const cards = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
      </svg>
    ),
    title: "Zahlung",
    items: [
      "Kreditkarte — Visa, Mastercard, American Express",
      "PayPal",
      "Sofortüberweisung",
    ],
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12H3l9-9 9 9h-2" />
        <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
        <path d="M9 21v-6h6v6" />
      </svg>
    ),
    title: "Versand",
    items: [
      "Kostenloser Versand in Deutschland",
      `Ab €${shipping.freeThresholdEU} europaweit kostenlos`,
      `Lieferzeit: ${shipping.deliveryTime}`,
      `Versandpartner: ${shipping.partners.join(" & ")}`,
    ],
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="1 4 1 11 8 11" />
        <path d="M3.51 15a9 9 0 1 0 .49-4.5" />
      </svg>
    ),
    title: "Rücksendung",
    items: [
      `${shipping.returnDays} Tage Rückgaberecht`,
      `Rücksendung an: ${contact.address.street}, ${contact.address.city}`,
      `Kosten der Rücksendung trägt der ${shipping.returnCostsBorne === "customer" ? "Käufer" : "Shop"}`,
      "Rückerstattung innerhalb von 14 Tagen nach Wareneingang",
    ],
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.47a2 2 0 0 1 1.99-2.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.5a16 16 0 0 0 6.29 6.29l.62-.62a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
    title: "Kontakt",
    items: [
      `E-Mail: ${contact.email}`,
      ...(contact.phone ? [`Telefon: ${contact.phone}`] : []),
      "Wir antworten in der Regel werktags innerhalb von 24 Stunden.",
    ],
  },
];

export default function Kundenservice() {
  return (
    <LegalLayout title="Kundenservice" subtitle="Wir helfen dir gerne weiter">

      <div className="grid sm:grid-cols-2 gap-6">
        {cards.map((card) => (
          <div key={card.title} className="bg-paper2 px-8 py-8 rounded-sm">
            <div className="flex items-center gap-3 mb-5">
              <span className="text-sage">{card.icon}</span>
              <h2 className="font-heading text-2xl text-ink">{card.title}</h2>
            </div>
            <ul className="space-y-2">
              {card.items.map((item) => (
                <li key={item} className="flex items-start gap-2 font-body text-sm text-ink3 leading-relaxed">
                  <span className="mt-1.5 w-1 h-1 rounded-full bg-sage shrink-0" aria-hidden="true" />
                  {item.startsWith("E-Mail:") ? (
                    <span>
                      E-Mail:{" "}
                      <a
                        href={`mailto:${contact.email}`}
                        className="underline underline-offset-2 hover:text-ink transition-colors"
                      >
                        {contact.email}
                      </a>
                    </span>
                  ) : (
                    item
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="bg-ink text-paper px-8 py-10 rounded-sm text-center">
        <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-3">Direkter Kontakt</p>
        <h2 className="font-heading italic text-3xl mb-3">Du hast noch Fragen?</h2>
        <p className="font-body text-sm text-tan mb-6 max-w-sm mx-auto leading-relaxed">
          Wir antworten in der Regel werktags innerhalb von 24 Stunden.
        </p>
        <a
          href={`mailto:${contact.email}`}
          className="inline-flex items-center justify-center h-12 px-10 font-body text-xs tracking-[0.25em] uppercase bg-paper text-ink hover:bg-sage hover:text-paper transition-colors"
        >
          E-Mail schreiben
        </a>
      </div>

    </LegalLayout>
  );
}
