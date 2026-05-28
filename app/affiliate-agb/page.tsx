import Link from "next/link";
import LegalLayout, { Divider, Section } from "@/app/components/LegalLayout";

export const metadata = {
  title: "Affiliate-AGB – Blazed Outfitters",
};

export default function AffiliateAGBPage() {
  return (
    <LegalLayout
      title="Affiliate Geschäftsbedingungen"
      subtitle="Blazed Partnerprogramm · Stand 01. Januar 2025"
    >
      <Section title="§ 1 Geltungsbereich">
        <p>
          Diese Allgemeinen Geschäftsbedingungen regeln die vertragliche Beziehung zwischen
          Blazed Outfitters, vertreten durch R&amp;C Lifestyle UG (haftungsbeschränkt),
          Seckbacher Landstraße 17, 60389 Frankfurt am Main, nachfolgend „Anbieter“ genannt,
          und den Teilnehmern des Affiliate-Programms, nachfolgend „Affiliate“ genannt.
        </p>
        <p>
          Durch die Anmeldung zum Affiliate-Programm erklärt sich der Affiliate mit diesen
          Bedingungen einverstanden.
        </p>
      </Section>

      <Divider />

      <Section title="§ 2 Teilnahmebedingungen">
        <ol className="list-decimal list-inside space-y-2">
          <li>Teilnahmeberechtigt sind natürliche und juristische Personen, die das 18. Lebensjahr vollendet haben.</li>
          <li>Der Anbieter behält sich vor, Affiliate-Bewerbungen ohne Angabe von Gründen abzulehnen.</li>
          <li>Der Affiliate verpflichtet sich, zur Verfügung gestellte Werbemittel nur im Einklang mit geltendem Recht und diesen Bedingungen zu verwenden.</li>
        </ol>
      </Section>

      <Divider />

      <Section title="§ 3 Vertragsgegenstand">
        <p>
          Der Anbieter stellt dem Affiliate persönliche Links, Rabattcodes und Werbematerialien
          wie Grafiken, Produktbilder, Textlinks oder Social-Media-Vorlagen zur Verfügung.
        </p>
        <p>
          Der Affiliate erhält eine Provision für qualifizierte Verkäufe, die über seine
          Affiliate-Links oder zugeordneten Rabattcodes generiert werden.
        </p>
      </Section>

      <Divider />

      <Section title="§ 4 Registrierung und Konto">
        <ol className="list-decimal list-inside space-y-2">
          <li>Der Affiliate registriert sich über das Bewerbungsformular auf der Website.</li>
          <li>Die Angabe wahrheitsgemäßer und vollständiger Daten ist verpflichtend.</li>
          <li>Der Affiliate ist für die Geheimhaltung seiner Zugangsdaten verantwortlich.</li>
          <li>Der Affiliate haftet für Aktivitäten, die über sein Konto erfolgen, soweit er diese zu vertreten hat.</li>
        </ol>
      </Section>

      <Divider />

      <Section title="§ 5 Provisionsmodell">
        <ol className="list-decimal list-inside space-y-2">
          <li>
            Die Standardprovision beträgt <strong className="text-ink">10 % des Netto-Warenwerts</strong>
            {" "}für jeden qualifizierten Verkauf.
          </li>
          <li>Ein qualifizierter Verkauf ist eine Bestellung, die nicht storniert, vollständig zurückgesendet oder widerrufen wurde.</li>
          <li>Provisionen werden zunächst als offen geführt und erst nach Prüfung freigegeben.</li>
          <li>Der Anbieter kann das Provisionsmodell ändern. Änderungen werden dem Affiliate mit einer Frist von 14 Tagen per E-Mail mitgeteilt.</li>
        </ol>
      </Section>

      <Divider />

      <Section title="§ 6 Auszahlung der Provision">
        <ol className="list-decimal list-inside space-y-2">
          <li>
            Die Auszahlung erfolgt monatlich, sofern der freigegebene Mindestbetrag von
            <strong className="text-ink"> 25 €</strong> erreicht wurde.
          </li>
          <li>Wird der Mindestbetrag nicht erreicht, wird das Guthaben in den nächsten Monat übertragen.</li>
          <li>Die Auszahlung erfolgt per Überweisung oder PayPal auf die vom Affiliate angegebenen Zahlungsdaten.</li>
          <li>Der Affiliate ist selbst für die ordnungsgemäße Versteuerung seiner Einkünfte verantwortlich.</li>
        </ol>
      </Section>

      <Divider />

      <Section title="§ 7 Pflichten des Affiliates">
        <ol className="list-decimal list-inside space-y-2">
          <li>Werbematerialien dürfen ausschließlich auf rechtmäßigen und seriösen Plattformen genutzt werden.</li>
          <li>
            Unzulässig sind insbesondere:
            <ul className="list-disc list-inside space-y-1 mt-2 ml-4">
              <li>irreführende Inhalte oder falsche Versprechen,</li>
              <li>Spam-Mails oder andere unerwünschte Werbenachrichten,</li>
              <li>Werbung auf Seiten mit illegalen oder jugendgefährdenden Inhalten,</li>
              <li>Eigenkäufe zur Provisionsgenerierung,</li>
              <li>Brand-Bidding oder die Registrierung von Domains und Social-Media-Accounts mit „Blazed Outfitters“ ohne vorherige schriftliche Zustimmung.</li>
            </ul>
          </li>
        </ol>
      </Section>

      <Divider />

      <Section title="§ 8 Laufzeit und Kündigung">
        <ol className="list-decimal list-inside space-y-2">
          <li>Der Vertrag läuft auf unbestimmte Zeit und kann von beiden Parteien mit einer Frist von 14 Tagen gekündigt werden.</li>
          <li>Bei Verstößen gegen diese Bedingungen kann der Anbieter den Affiliate-Vertrag fristlos kündigen und das Affiliate-Konto sperren.</li>
          <li>Mit Kündigung endet das Recht des Affiliates, Werbemittel und Markenkennzeichen von Blazed Outfitters zu verwenden.</li>
        </ol>
      </Section>

      <Divider />

      <Section title="§ 9 Haftung">
        <ol className="list-decimal list-inside space-y-2">
          <li>Der Anbieter haftet nicht für indirekte Schäden oder entgangene Gewinne des Affiliates.</li>
          <li>Der Anbieter übernimmt keine Gewähr für die jederzeitige und ununterbrochene Verfügbarkeit der Affiliate-Plattform.</li>
          <li>Die Haftung bei Vorsatz, grober Fahrlässigkeit sowie bei Verletzung von Leben, Körper oder Gesundheit bleibt unberührt.</li>
        </ol>
      </Section>

      <Divider />

      <Section title="§ 10 Datenschutz">
        <ol className="list-decimal list-inside space-y-2">
          <li>Personenbezogene Daten des Affiliates werden zum Zweck der Durchführung des Affiliate-Programms verarbeitet.</li>
          <li>
            Ergänzend gelten die{" "}
            <Link href="/datenschutz" className="underline underline-offset-2 hover:text-ink transition-colors">
              Datenschutzbestimmungen
            </Link>
            {" "}des Anbieters.
          </li>
        </ol>
      </Section>

      <Divider />

      <Section title="§ 11 Änderung der Bedingungen">
        <p>
          Der Anbieter behält sich vor, diese Bedingungen zu ändern. Änderungen werden dem
          Affiliate mit einer Frist von 14 Tagen per E-Mail mitgeteilt. Widerspricht der
          Affiliate den Änderungen nicht innerhalb dieser Frist, gelten sie als akzeptiert.
        </p>
      </Section>

      <Divider />

      <Section title="§ 12 Schlussbestimmungen">
        <ol className="list-decimal list-inside space-y-2">
          <li>Es gilt das Recht der Bundesrepublik Deutschland unter Ausschluss des UN-Kaufrechts.</li>
          <li>Gerichtsstand ist der Sitz des Anbieters, sofern der Affiliate Kaufmann ist.</li>
          <li>Sollten einzelne Bestimmungen unwirksam sein, bleibt die Wirksamkeit der übrigen Bestimmungen unberührt.</li>
        </ol>
      </Section>
    </LegalLayout>
  );
}
