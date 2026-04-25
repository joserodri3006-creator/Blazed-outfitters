import LegalLayout, { Section, Divider } from "@/app/components/LegalLayout";
import type { Metadata } from "next";
import shopConfig from "@/shop.config";

const { legal, contact, seo } = shopConfig;

export const metadata: Metadata = {
  title: "Impressum",
  description: `Impressum von ${shopConfig.name} – ${legal.companyName}, ${legal.address.city}. Angaben gemäß § 5 TMG.`,
  alternates: { canonical: `${seo.baseUrl}/impressum` },
  robots: { index: false, follow: false },
};

export default function Impressum() {
  return (
    <LegalLayout title="Impressum" subtitle="Angaben gemäß § 5 TMG">

      <Section title="Anbieter">
        <p>
          <strong className="text-ink">{shopConfig.name}</strong><br />
          Eine Marke von {legal.companyName}
        </p>
        <p>
          {legal.address.street}<br />
          {legal.address.city}<br />
          {legal.address.country}
        </p>
        <p>
          <strong className="text-ink">Geschäftsführer:</strong>{" "}
          {legal.directors.join(" und ")}
        </p>
        <p>
          <strong className="text-ink">Registereintrag:</strong><br />
          {legal.registerEntry} · {legal.registerCourt}
        </p>
      </Section>

      <Divider />

      <Section title="Kontakt">
        <p>
          <strong className="text-ink">E-Mail:</strong>{" "}
          <a href={`mailto:${contact.email}`} className="underline underline-offset-2 hover:text-ink transition-colors">
            {contact.email}
          </a>
        </p>
        {contact.phone && (
          <p><strong className="text-ink">Telefon:</strong> {contact.phone}</p>
        )}
      </Section>

      <Divider />

      <Section title="EU-Streitschlichtung">
        <p>
          Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:{" "}
          <a
            href="https://ec.europa.eu/consumers/odr/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-ink transition-colors"
          >
            https://ec.europa.eu/consumers/odr/
          </a>
        </p>
        <p>
          Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer
          Verbraucherschlichtungsstelle teilzunehmen.
        </p>
      </Section>

      <Divider />

      <Section title="Haftung für Inhalte">
        <p>
          Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene Inhalte auf diesen Seiten
          nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 TMG sind wir als
          Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde
          Informationen zu überwachen.
        </p>
        <p>
          Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den
          allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist jedoch
          erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich.
        </p>
      </Section>

      <Section title="Haftung für Links">
        <p>
          Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen
          Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen.
          Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber
          der Seiten verantwortlich.
        </p>
      </Section>

      <Section title="Urheberrecht">
        <p>
          Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen
          dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art
          der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen
          Zustimmung des jeweiligen Autors bzw. Erstellers.
        </p>
      </Section>

    </LegalLayout>
  );
}
