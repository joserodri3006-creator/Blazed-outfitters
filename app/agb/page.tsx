import LegalLayout, { Section, Divider } from "@/app/components/LegalLayout";
import type { Metadata } from "next";
import shopConfig from "@/shop.config";

const { legal, contact, seo } = shopConfig;

export const metadata: Metadata = {
  title: "AGB",
  description: `Allgemeine Geschäftsbedingungen von ${shopConfig.name} – ${legal.companyName}. Alle Informationen zu Vertragsschluss, Zahlung, Lieferung und Widerrufsrecht.`,
  alternates: { canonical: `${seo.baseUrl}/agb` },
  robots: { index: false, follow: false },
};

export default function AGB() {
  return (
    <LegalLayout title="Allgemeine Geschäftsbedingungen" subtitle={`Gültig ab ${legal.agbValidFrom}`}>

      <Section title="§ 1 Geltungsbereich">
        <p>
          Diese Allgemeinen Geschäftsbedingungen (AGB) gelten für alle Verträge zwischen
          {legal.companyName}, {legal.address.street}, {legal.address.city}
          (nachfolgend „Verkäufer") und dem Kunden, die über den Online-Shop {seo.baseUrl.replace("https://", "")}
          geschlossen werden.
        </p>
        <p>
          Abweichende Bedingungen des Kunden werden nicht anerkannt, es sei denn, der Verkäufer
          stimmt ihrer Geltung ausdrücklich schriftlich zu.
        </p>
      </Section>

      <Divider />

      <Section title="§ 2 Vertragsschluss">
        <p>
          Die Darstellung der Produkte im Online-Shop stellt kein rechtlich bindendes Angebot dar,
          sondern eine Aufforderung zur Bestellung. Durch das Absenden der Bestellung gibt der Kunde
          ein verbindliches Angebot ab.
        </p>
        <p>
          Die Annahme des Angebots erfolgt durch eine Auftragsbestätigung per E-Mail oder durch
          Versendung der Ware. Der Vertrag kommt erst mit Zugang dieser Bestätigung zustande.
        </p>
      </Section>

      <Divider />

      <Section title="§ 3 Preise und Zahlungsbedingungen">
        <p>
          Alle Preise sind Endpreise und enthalten die gesetzliche Mehrwertsteuer. Versandkosten
          werden gesondert ausgewiesen.
        </p>
        <p>Folgende Zahlungsmethoden stehen zur Verfügung:</p>
        <ul className="list-disc list-inside space-y-1 mt-2">
          <li>Kreditkarte (Visa, Mastercard)</li>
          <li>PayPal</li>
          <li>Sofortüberweisung</li>
        </ul>
        <p className="mt-3">
          Die Zahlung ist mit Abschluss der Bestellung fällig. Bei Zahlungsverzug ist der Verkäufer
          berechtigt, Verzugszinsen in gesetzlicher Höhe zu berechnen.
        </p>
      </Section>

      <Divider />

      <Section title="§ 4 Lieferung und Versand">
        <p>
          Die Lieferung erfolgt an die vom Kunden angegebene Lieferadresse. Lieferungen sind
          ausschließlich innerhalb Deutschlands und in ausgewählte EU-Länder möglich.
        </p>
        <ul className="list-disc list-inside space-y-1 mt-2">
          <li>Versandkostenfrei innerhalb Deutschlands</li>
          <li>Lieferzeit: 4–7 Werktage nach Zahlungseingang</li>
          <li>Versandpartner: DHL / Hermes</li>
        </ul>
        <p className="mt-3">
          Angegebene Lieferzeiten sind unverbindlich. Verzögerungen durch höhere Gewalt oder
          Lieferengpässe berechtigen den Kunden nicht zum Rücktritt.
        </p>
      </Section>

      <Divider />

      <Section title="§ 5 Widerrufsrecht">
        <p>
          Verbrauchern steht ein gesetzliches Widerrufsrecht zu. Die Widerrufsfrist beträgt
          <strong className="text-ink"> 30 Tage</strong> ab dem Tag, an dem du oder ein von dir
          benannter Dritter die Waren in Besitz genommen haben.
        </p>
        <p>
          Um dein Widerrufsrecht auszuüben, musst du uns mittels einer eindeutigen Erklärung
          (z. B. per E-Mail an{" "}
          <a href={`mailto:${contact.email}`} className="underline underline-offset-2 hover:text-ink transition-colors">
            {contact.email}
          </a>
          ) über deinen Entschluss, diesen Vertrag zu widerrufen, informieren.
        </p>
        <p>
          Die Kosten der Rücksendung trägt der Käufer. Wir erstatten den Kaufpreis innerhalb
          von 14 Tagen nach Eingang der zurückgesandten Ware.
        </p>
      </Section>

      <Divider />

      <Section title="§ 6 Gewährleistung">
        <p>
          Es gelten die gesetzlichen Gewährleistungsrechte. Die Gewährleistungsfrist beträgt
          zwei Jahre ab Lieferung der Ware.
        </p>
        <p>
          Bei Mängeln hast du zunächst Anspruch auf Nacherfüllung (Nachbesserung oder Ersatzlieferung).
          Schlägt die Nacherfüllung fehl, kannst du wahlweise den Kaufpreis mindern oder vom
          Vertrag zurücktreten.
        </p>
      </Section>

      <Divider />

      <Section title="§ 7 Schlussbestimmungen">
        <p>
          Es gilt das Recht der Bundesrepublik Deutschland unter Ausschluss des UN-Kaufrechts.
          Ist der Kunde Kaufmann, juristische Person des öffentlichen Rechts oder öffentlich-rechtliches
          Sondervermögen, ist ausschließlicher Gerichtsstand Frankfurt am Main.
        </p>
        <p>
          Sollten einzelne Bestimmungen dieser AGB unwirksam sein oder werden, bleibt die
          Wirksamkeit der übrigen Bestimmungen unberührt.
        </p>
      </Section>

    </LegalLayout>
  );
}
