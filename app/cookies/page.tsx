import LegalLayout, { Section, Divider } from "@/app/components/LegalLayout";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie-Richtlinie",
  description: "Cookie-Richtlinie von Blazed Outfitters – Informationen zu den verwendeten Cookies und wie du deine Einstellungen verwalten kannst.",
  alternates: { canonical: "https://blazedoutfitters.com/cookies" },
  robots: { index: false, follow: false },
};

export default function Cookies() {
  return (
    <LegalLayout title="Cookie-Richtlinie" subtitle="DSGVO-konforme Cookie-Informationen">

      <Section title="Was sind Cookies?">
        <p>
          Cookies sind kleine Textdateien, die von einer Website auf deinem Gerät gespeichert werden.
          Sie ermöglichen es der Website, deinen Browser beim nächsten Besuch wiederzuerkennen und
          bestimmte Informationen zu speichern.
        </p>
        <p>
          Wir verwenden ausschließlich Cookies, die entweder technisch notwendig sind oder für die
          du deine ausdrückliche Einwilligung gegeben hast.
        </p>
      </Section>

      <Divider />

      <Section title="Technisch notwendige Cookies">
        <p>
          Diese Cookies sind für den Betrieb der Website unbedingt erforderlich. Ohne sie können
          grundlegende Funktionen wie der Warenkorb oder der Login nicht gewährleistet werden.
          Sie werden automatisch gesetzt und können nicht deaktiviert werden.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-paper3">
                <th className="text-left font-body tracking-widest uppercase text-tan pb-2 pr-4">Cookie</th>
                <th className="text-left font-body tracking-widest uppercase text-tan pb-2 pr-4">Zweck</th>
                <th className="text-left font-body tracking-widest uppercase text-tan pb-2">Laufzeit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper3">
              {[
                { name: "cookie_consent", zweck: "Speichert deine Cookie-Entscheidung", laufzeit: "1 Jahr" },
                { name: "woocommerce_cart_hash", zweck: "Warenkorb-Status", laufzeit: "Session" },
                { name: "wp_woocommerce_session_*", zweck: "Session-Verwaltung Shop", laufzeit: "2 Tage" },
              ].map((row) => (
                <tr key={row.name}>
                  <td className="py-2.5 pr-4 font-mono text-ink">{row.name}</td>
                  <td className="py-2.5 pr-4 text-ink3">{row.zweck}</td>
                  <td className="py-2.5 text-ink3">{row.laufzeit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Divider />

      <Section title="Analyse-Cookies (optional)">
        <p>
          Mit deiner Einwilligung setzen wir Analyse-Cookies ein, um das Nutzerverhalten auf
          unserer Website zu verstehen und das Einkaufserlebnis zu verbessern. Diese Cookies
          werden nur nach deiner Zustimmung aktiviert.
        </p>
        <p>
          Analyse-Cookies erfassen anonymisierte Daten wie Seitenaufrufe, Verweildauer und
          Klickpfade. Eine Weitergabe an Dritte erfolgt nur in anonymisierter Form.
        </p>
        <p>
          Du kannst deine Einwilligung jederzeit widerrufen, indem du unsere Cookie-Einstellungen
          erneut aufrufst oder deinen Browser entsprechend konfigurierst.
        </p>
      </Section>

      <Divider />

      <Section title="Cookies in deinem Browser deaktivieren">
        <p>
          Du kannst Cookies in den Einstellungen deines Browsers jederzeit deaktivieren oder löschen.
          Bitte beachte, dass das Deaktivieren von Cookies die Funktionalität der Website einschränken kann.
        </p>
        <p>Anleitungen für die gängigen Browser:</p>
        <ul className="list-disc list-inside space-y-1 mt-2">
          <li>
            <strong className="text-ink">Google Chrome:</strong> Einstellungen → Datenschutz und Sicherheit → Cookies und andere Websitedaten
          </li>
          <li>
            <strong className="text-ink">Mozilla Firefox:</strong> Einstellungen → Datenschutz & Sicherheit → Cookies und Websitedaten
          </li>
          <li>
            <strong className="text-ink">Safari:</strong> Einstellungen → Datenschutz → Cookies und Websitedaten verwalten
          </li>
          <li>
            <strong className="text-ink">Microsoft Edge:</strong> Einstellungen → Cookies und Websiteberechtigungen
          </li>
        </ul>
      </Section>

      <Divider />

      <Section title="Kontakt">
        <p>
          Bei Fragen zu unserer Cookie-Richtlinie wende dich bitte an:{" "}
          <a href="mailto:info@blazedoutfitters.com" className="underline underline-offset-2 hover:text-ink transition-colors">
            info@blazedoutfitters.com
          </a>
        </p>
        <p>
          Weitere Informationen zum Datenschutz findest du in unserer{" "}
          <a href="/datenschutz" className="underline underline-offset-2 hover:text-ink transition-colors">
            Datenschutzerklärung
          </a>.
        </p>
      </Section>

    </LegalLayout>
  );
}
