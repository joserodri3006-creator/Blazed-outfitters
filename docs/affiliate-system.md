# Blazed Affiliate System

## Architekturentscheidung

WooCommerce ist fuer Blazed Outfitters nur noch Uebergangsinfrastruktur. Das Affiliate-System ist deshalb als eigenes Supabase/Postgres-Modul gebaut und nicht als WooCommerce-Addon. Coupons, Attribution, Visits, Provisionen, Payouts und Admin-Kontrolle liegen in der Blazed-Datenbank.

## Enthaltenes MVP

- Affiliate-Bewerbung unter `/affiliate/register`
- Affiliate-Login unter `/affiliate/login`
- Affiliate-Dashboard unter `/affiliate/dashboard`
- Admin-Steuerung unter `/admin/affiliates`
- Referral-Tracking via `?ref=slug` auf allen Seiten
- Kurzlink-Redirect via `/ref/[slug]`
- eigene Affiliate-Coupons via `/api/checkout/apply-coupon`
- Visit-Logging mit gehashter IP und gehashtem User-Agent
- Last-Click-Cookie mit konfigurierbarer Laufzeit
- Rabattcode schlaegt Cookie bei Attribution
- Provisionsanlage ueber `/api/affiliate/order-events`
- Admin-Freigabe, Storno und Payout-CSV
- Level-2-Datenmodell vorbereitet, Feature Flag default `false`
- Level-2-Provision aktivierbar: 2,5 Prozent fuer den werbenden Affiliate
- Brevo-Mail-Abstraktion fuer Bewerbungs- und Admin-Mails
- Affiliate-Portal mit Tabs, Logout, Zeitraum-Reporting und Kontaktformular

## Datenbank

Migration ausfuehren:

```bash
psql "$DATABASE_URL" -f database/migrations/20260528_affiliate_system.sql
psql "$DATABASE_URL" -f database/migrations/20260528_affiliate_status_events.sql
psql "$DATABASE_URL" -f database/migrations/20260528_enable_level_2_affiliate.sql
psql "$DATABASE_URL" -f database/migrations/20260529_affiliate_admin_controls.sql
```

Erwartete Env-Variablen:

```bash
DATABASE_URL=postgres://...
# oder
SUPABASE_DATABASE_URL=postgres://...

NEXT_PUBLIC_SITE_URL=https://blazedoutfitters.com
AFFILIATE_HASH_SECRET=long-random-secret
AFFILIATE_EVENT_SECRET=long-random-webhook-secret
CRON_SECRET=long-random-vercel-cron-secret

BREVO_API_KEY=...
BREVO_SENDER_EMAIL=...
BREVO_SENDER_NAME="Blazed Outfitters"
BREVO_LIST_ID=...
BREVO_CUSTOMERS_LIST_ID=5
BREVO_AFFILIATES_LIST_ID=...
AFFILIATE_ADMIN_EMAIL=...
```

## E-Mail-Marketing / Newsletter

Newsletter-Anmeldungen laufen ueber `/api/newsletter` direkt in Brevo:

- `POST /api/newsletter` validiert E-Mail und ausdrueckliche Zustimmung.
- Der Kontakt wird via Brevo Contacts API erstellt oder aktualisiert.
- Der Kontakt wird der Liste aus `BREVO_LIST_ID` hinzugefuegt.
- Die Kontaktlogik liegt zentral in `lib/brevo.ts`.
- Eine interne Benachrichtigung geht per Brevo an `AFFILIATE_ADMIN_EMAIL`, falls gesetzt.
- `RESEND_API_KEY` wird fuer Newsletter nicht mehr benoetigt.

Bestellungen koennen ueber `/api/affiliate/order-events` Kundenkontakte in Brevo synchronisieren,
wenn `customer_email` im Checkout-Event vorhanden ist. Diese Kontakte werden in
`BREVO_CUSTOMERS_LIST_ID` gelegt, standardmaessig Liste `5`.

Freigegebene Affiliates werden in Brevo synchronisiert, wenn `BREVO_AFFILIATES_LIST_ID` gesetzt ist.
Das gilt sowohl fuer Freigaben im Admin-Portal als auch fuer direkte Statusaenderungen in Supabase,
die ueber den Status-Event-Prozessor verarbeitet werden.

Die vollstaendige Listen-, Segment- und Attributstruktur ist in `docs/email-marketing.md`
dokumentiert.

Wichtig fuer DSGVO/Double-Opt-In: Der Code legt den Kontakt technisch in Brevo an. Falls fuer
Marketing-Mails Double-Opt-In genutzt werden soll, sollte die Liste oder eine Brevo-Automation so
konfiguriert werden, dass neue Kontakte erst nach Bestaetigung aktiv bespielt werden.

Admin-Bootstrap nach der Migration:

```sql
update customer_accounts
set role = 'admin'
where email = 'DEINE_ADMIN_EMAIL';
```

Alternativ kann ein Admin-Account direkt in `customer_accounts` angelegt werden, wenn ein gueltiger PBKDF2-Passworthash erzeugt wird.

## Order Events

Der kuenftige eigene Checkout sollte nach erfolgreicher Zahlung posten:

```http
POST /api/affiliate/order-events
x-affiliate-event-secret: ...
content-type: application/json
```

```json
{
  "event": "checkout_completed",
  "order_id": "BO-1001",
  "customer_email": "kunde@example.com",
  "order_total": 119,
  "product_total": 100,
  "discount_total": 5,
  "shipping_total": 0,
  "tax_total": 15.97,
  "currency": "EUR",
  "coupon_codes": ["MAX5"]
}
```

Storno/Refund/Retoure:

```json
{ "event": "order_refunded", "order_id": "BO-1001" }
```

## Direkte Statusaenderungen in Supabase

Wenn ein Affiliate direkt in Supabase von `pending` auf `active` oder `rejected` gesetzt wird,
legt ein Datenbank-Trigger in `affiliate_email_events` ein E-Mail-Event an. Vercel ruft im
Hobby-Plan einmal taeglich `/api/affiliate/status-events/process` auf und versendet daraus die
Freigabe- oder Ablehnungs-Mail.

Dafuer erforderlich:

- `database/migrations/20260528_affiliate_status_events.sql` ausfuehren
- `CRON_SECRET` in Vercel setzen
- Vercel Cron Deploy aktiv haben

Manuell kann die Verarbeitung auch so angestossen werden:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" \
  https://blazedoutfitters.com/api/affiliate/status-events/process
```

Hinweis: Vercel Hobby erlaubt keine Cron Jobs mehrmals pro Tag. Fuer nahezu sofortige Status-Mails
entweder auf Pro upgraden und den Cron wieder auf `*/5 * * * *` stellen oder den Endpoint nach
manuellen DB-Freigaben selbst ausloesen.

## Level-2-Provision

Level 2 ist ueber `affiliate_settings.level_2_enabled` steuerbar. Aktivierung:

```sql
insert into affiliate_settings (key, value)
values
  ('level_2_enabled', 'true'::jsonb),
  ('level_2_rate', '2.5'::jsonb)
on conflict (key) do update set value = excluded.value;
```

Affiliates koennen neue Partner ueber diesen Link werben:

```text
/affiliate/register?ref_aff=AFFILIATE_SLUG
```

Nach Freigabe des geworbenen Affiliates wird bei dessen Sales automatisch eine Level-2-Provision erzeugt.

## Affiliate-Portal

Das Portal liegt unter `/affiliate/dashboard` und ist in Tabs strukturiert:

- `overview`: KPIs, Start Guide und Level-2-Hinweis
- Startmaterialien wie Guide, Captions, Do's & Don'ts und Reel Hooks stehen direkt in der Uebersicht
- `performance`: Klicks, Sales, Umsatz und Conversion Rate auf Tages-, Wochen-, Monats-, Quartals- und Jahresbasis
- `links`: Hauptlink, Rabattcode, Produktlink-Generator und Affiliate-Einladungslink
- `commissions`: Provisionen und Auszahlungsläufe
- `assets`: groessere Werbemittel-Bibliothek nach Kategorien gruppiert
- `support`: Kontaktformular an das Affiliate Team

Das Kontaktformular sendet eine Mail an `AFFILIATE_ADMIN_EMAIL` und eine Eingangsbestätigung an den Affiliate. Voraussetzung ist die vorhandene Brevo-Konfiguration.

Zusaetzliche statische Affiliate-Ressourcen liegen unter `public/affiliate/` und werden im Tab `Werbemittel` verlinkt:

- `/affiliate/guide.md`
- `/affiliate/captions.md`
- `/affiliate/dos-donts.md`
- `/affiliate/reel-hooks.md`

## Admin-Portal

Der Admin-Bereich liegt unter `/admin/affiliates`.

- Admin-Bereich ist in Tabs strukturiert: Uebersicht, Reporting, Affiliates, Provisionen, Auszahlungen, Werbemittel
- Programm-Reporting fuer Besuche, Sales, Umsatz und Conversion auf Tages-, Wochen-, Monats-, Quartals- und Jahresbasis
- Affiliate-Detail unter `/admin/affiliates/[id]`
- Affiliate-Profil, Status, Parent-Affiliate, Auszahlungshinweise und Notizen bearbeitbar
- Individuelle Direkt-Provision pro Affiliate ueber `affiliates.commission_rate`
- Individuelle Level-2-Provision fuer geworbene Partner ueber `affiliates.level_2_commission_rate`
- Direkte Nachricht vom Admin an einen Affiliate per Brevo, inklusive Kopie an `AFFILIATE_ADMIN_EMAIL`
- Werbemittel-Bibliothek im Admin sichtbar, durchsuchbar, filterbar, bearbeitbar, archivierbar und loeschbar

Wenn kein individueller Satz gesetzt ist, nutzt das System weiterhin `default_commission_rate` bzw. `level_2_rate` aus `affiliate_settings`.

## Migration von SliceWP / WooCommerce

Empfohlener Ablauf:

1. SliceWP-Export erzeugen: Affiliates, Referral-Codes/Coupons, Commission/Referral-Historie und Payouts als CSV.
2. WooCommerce-Coupons exportieren, damit Code, Rabattwert und bisherige Nutzung sauber gemappt werden.
3. Daten in einer Staging-Tabelle normalisieren: E-Mail, Anzeigename, Slug, Coupon-Code, Status, PayPal/IBAN, Parent-Affiliate, bisherige offenen/freigegebenen Provisionen.
4. Import zuerst in Supabase Preview/Staging testen, niemals direkt in Production.
5. Passwoerter nicht migrieren. Fuer bestehende Affiliates entweder Reset-/Invite-Mail senden oder initiale temporaere Passwoerter erzeugen.
6. Alte Provisionen optional als `affiliate_commissions` mit `reason = 'Migrated from SliceWP'` importieren; historische Orders koennen als `affiliate_orders` mit `attribution_type = 'manual'` abgebildet werden.
7. Nach Stichprobenpruefung Production-Import ausfuehren und SliceWP/WooCommerce-Affiliate-Links auf das neue Portal verweisen.

Wichtiges Mapping:

- SliceWP Affiliate -> `customer_accounts` + `affiliates`
- SliceWP Affiliate Slug/ID -> `affiliates.slug` und `affiliate_code`
- Woo Coupon -> `affiliate_coupons`
- SliceWP Referrals/Commissions -> `affiliate_orders` + `affiliate_commissions`
- SliceWP Payouts -> `affiliate_payouts`
- Geworbene Affiliates -> `affiliates.referred_by_affiliate_id`

## Aktuelle WooCommerce-Uebergangsbruecke

Der Warenkorb prueft eigene Blazed-Coupons bereits ueber `/api/checkout/apply-coupon`. Beim Weiterleiten zum alten WooCommerce-Warenkorb werden `blazed_coupon` und `ref` als Query-Parameter angehaengt. Das ersetzt noch keine finale WooCommerce-Order-Attribution; fuer saubere Provisionen braucht der eigene Checkout spaeter den Order-Event oben.

## Datenschutz

- Affiliate-Cookie ist First-Party.
- IP und User-Agent werden nicht im Klartext gespeichert.
- `AFFILIATE_HASH_SECRET` sollte produktionsspezifisch und stabil sein, damit Auffaelligkeiten wiedererkennbar bleiben.
- Cookie-/Datenschutztexte muessen vor Launch rechtlich ergaenzt werden.

## Bekannte Folgeschritte

- Supabase Auth kann spaeter die interne PBKDF2-Session-Schicht ersetzen.
- Retourenmanagement ist im Datenmodell/Event-Handling vorbereitet, aber fachlich noch nicht vorhanden.
- Teilrefunds sollten vor Launch des eigenen Checkouts entweder anteilig berechnet oder in den Status `pending manual review` ueberfuehrt werden.
- E-Mail-Templates sind aktuell Code-Templates; editierbare Templates koennen spaeter ueber DB/Dateien kommen.
