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

      <Section title="KI-gestützter Shopping-Assistent (AI Stylist)">
        <p>
          Unser Online-Shop verwendet einen KI-gestützten Shopping-Assistenten („AI Stylist") zur
          Produktberatung und im Kundenservice. Dieser wird durch die Claude API von{" "}
          <strong className="text-ink">Anthropic, PBC</strong> (San Francisco, USA) betrieben.
        </p>

        <p className="font-body text-[10px] tracking-[0.25em] uppercase text-ink mt-4 mb-1">Datenverarbeitung</p>
        <p>
          Bei der Nutzung des AI Stylists werden Ihre eingegebenen Nachrichten an die Server von
          Anthropic in den USA übermittelt und dort verarbeitet. Die Verarbeitung dient
          ausschließlich der Generierung einer Antwort auf Ihre Anfrage.
        </p>
        <p>Es werden verarbeitet:</p>
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li>Ihre Chat-Nachrichten (Texteingaben)</li>
          <li>Produktinformationen aus unserem Katalog (zur Beratung)</li>
        </ul>
        <p className="mt-2">Es werden <strong className="text-ink">nicht</strong> verarbeitet:</p>
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li>Zahlungsdaten</li>
          <li>Passwörter oder Login-Daten</li>
        </ul>

        <p className="font-body text-[10px] tracking-[0.25em] uppercase text-ink mt-4 mb-1">Speicherdauer</p>
        <p>
          Anthropic speichert API-Eingaben und -Ausgaben für maximal 7 Tage und löscht diese
          anschließend automatisch. Eine Nutzung Ihrer Daten zum Training von KI-Modellen findet
          nicht statt.
        </p>

        <p className="font-body text-[10px] tracking-[0.25em] uppercase text-ink mt-4 mb-1">Rechtsgrundlage</p>
        <p>
          Die Verarbeitung erfolgt auf Grundlage unseres berechtigten Interesses gemäß
          Art. 6 Abs. 1 lit. f DSGVO, eine effiziente und hilfreiche Kundenberatung anzubieten.
        </p>

        <p className="font-body text-[10px] tracking-[0.25em] uppercase text-ink mt-4 mb-1">Drittlandtransfer</p>
        <p>
          Die Datenübermittlung in die USA erfolgt auf Grundlage der EU-Standardvertragsklauseln
          gemäß Art. 46 Abs. 2 lit. c DSGVO, die Anthropic als Auftragsverarbeiter umsetzt.
        </p>

        <p className="font-body text-[10px] tracking-[0.25em] uppercase text-ink mt-4 mb-1">Freiwilligkeit</p>
        <p>
          Die Nutzung des AI Stylists ist freiwillig. Sie können den Shop vollständig nutzen,
          ohne den AI Stylist zu verwenden.
        </p>

        <p className="font-body text-[10px] tracking-[0.25em] uppercase text-ink mt-4 mb-1">Auftragsverarbeitung</p>
        <p>
          Mit Anthropic wurde ein Auftragsverarbeitungsvertrag (Data Processing Agreement) gemäß
          Art. 28 DSGVO geschlossen.
        </p>

        <p className="mt-4">
          <strong className="text-ink">Verantwortlicher:</strong> R&amp;C Lifestyle UG (haftungsbeschränkt),
          Seckbacher Landstraße 17, 60389 Frankfurt am Main ·{" "}
          <a href="mailto:info@blazedoutfitters.com" className="underline underline-offset-2 hover:text-ink transition-colors">
            info@blazedoutfitters.com
          </a>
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
