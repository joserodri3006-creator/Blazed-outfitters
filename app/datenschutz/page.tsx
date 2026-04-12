import LegalLayout, { Section, Divider } from "@/app/components/LegalLayout";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
  description: "Datenschutzerklärung von Blazed Outfitters – DSGVO-konforme Informationen zur Verarbeitung deiner personenbezogenen Daten.",
  alternates: { canonical: "https://blazedoutfitters.com/datenschutz" },
  robots: { index: false, follow: false },
};

export default function Datenschutz() {
  return (
    <LegalLayout title="Datenschutzerklärung" subtitle="DSGVO-konforme Datenschutzerklärung">

      <Section title="Verantwortlicher">
        <p>
          R&amp;C Lifestyle UG (haftungsbeschränkt)<br />
          Seckbacher Landstraße 17<br />
          60389 Frankfurt am Main<br />
          Deutschland
        </p>
        <p>
          <strong className="text-ink">E-Mail:</strong>{" "}
          <a href="mailto:info@blazedoutfitters.com" className="underline underline-offset-2 hover:text-ink transition-colors">
            info@blazedoutfitters.com
          </a>
        </p>
      </Section>

      <Divider />

      <Section title="Erhebung und Verarbeitung personenbezogener Daten">
        <p>
          Wir erheben personenbezogene Daten, wenn du uns diese im Rahmen deiner Bestellung,
          Kontoregistrierung oder Kontaktaufnahme mitteilst. Dazu gehören Name, Adresse,
          E-Mail-Adresse und Zahlungsinformationen.
        </p>
        <p>
          Die Verarbeitung deiner Daten erfolgt auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO
          (Vertragserfüllung) und Art. 6 Abs. 1 lit. f DSGVO (berechtigte Interessen).
        </p>
        <p>
          Deine Daten werden ausschließlich für die Abwicklung deiner Bestellungen sowie zur
          Kommunikation mit dir verwendet. Eine Weitergabe an Dritte erfolgt nur, soweit dies
          zur Vertragserfüllung notwendig ist (z. B. Versanddienstleister DHL/Hermes).
        </p>
      </Section>

      <Divider />

      <Section title="Cookies und Tracking">
        <p>
          Unsere Website verwendet Cookies. Technisch notwendige Cookies werden automatisch gesetzt
          und können nicht deaktiviert werden, da sie für den Betrieb der Website erforderlich sind.
        </p>
        <p>
          Analyse-Cookies werden nur nach deiner ausdrücklichen Einwilligung gesetzt. Du kannst
          deine Einwilligung jederzeit widerrufen. Weitere Details findest du in unserer{" "}
          <a href="/cookies" className="underline underline-offset-2 hover:text-ink transition-colors">
            Cookie-Richtlinie
          </a>.
        </p>
      </Section>

      <Divider />

      <Section title="Speicherdauer">
        <p>
          Wir speichern deine Daten nur so lange, wie es für die Erfüllung des Vertragszwecks
          erforderlich ist oder gesetzliche Aufbewahrungspflichten dies vorschreiben. Steuerrelevante
          Daten werden gemäß § 147 AO 10 Jahre aufbewahrt.
        </p>
      </Section>

      <Divider />

      <Section title="Deine Rechte">
        <p>Du hast gemäß DSGVO folgende Rechte:</p>
        <ul className="list-disc list-inside space-y-1 mt-2">
          <li><strong className="text-ink">Auskunft</strong> – Du kannst jederzeit Auskunft über deine gespeicherten Daten verlangen (Art. 15 DSGVO).</li>
          <li><strong className="text-ink">Berichtigung</strong> – Du hast das Recht, unrichtige Daten berichtigen zu lassen (Art. 16 DSGVO).</li>
          <li><strong className="text-ink">Löschung</strong> – Du kannst die Löschung deiner Daten verlangen, soweit keine gesetzlichen Aufbewahrungspflichten entgegenstehen (Art. 17 DSGVO).</li>
          <li><strong className="text-ink">Einschränkung</strong> – Du kannst die Einschränkung der Verarbeitung verlangen (Art. 18 DSGVO).</li>
          <li><strong className="text-ink">Datenübertragbarkeit</strong> – Du hast das Recht auf Herausgabe deiner Daten in einem strukturierten Format (Art. 20 DSGVO).</li>
          <li><strong className="text-ink">Widerspruch</strong> – Du kannst der Verarbeitung deiner Daten jederzeit widersprechen (Art. 21 DSGVO).</li>
        </ul>
        <p className="mt-3">
          Zur Ausübung deiner Rechte wende dich an:{" "}
          <a href="mailto:info@blazedoutfitters.com" className="underline underline-offset-2 hover:text-ink transition-colors">
            info@blazedoutfitters.com
          </a>
        </p>
        <p>
          Du hast außerdem das Recht, dich bei einer Datenschutzaufsichtsbehörde zu beschweren.
          Die zuständige Behörde ist der Hessische Beauftragte für Datenschutz und
          Informationsfreiheit (HBDI), Wiesbaden.
        </p>
      </Section>

    </LegalLayout>
  );
}
