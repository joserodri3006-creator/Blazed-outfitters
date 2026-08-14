# Blazed Outfitters E-Mail-Marketing

## Zielstruktur

Brevo ist das fuehrende System fuer Marketing-Kontakte. Der Shop entscheidet, welchen Status ein
Kontakt hat. Brevo nutzt Listen, Attribute und Segmente, um die passenden Kampagnen auszuspielen.

## Listen

- `Newsletter`: Website-Anmeldungen mit Marketing-Zustimmung (`BREVO_LIST_ID`)
- `Customers`: alle Kaeuferinnen und Kaeufer (`BREVO_CUSTOMERS_LIST_ID`, aktuell `5`)
- `Affiliates`: aktive Affiliates (`BREVO_AFFILIATES_LIST_ID`)
- `Legacy Import`: temporaere Liste fuer historische WooCommerce-/SliceWP-Importe

Kontakte duerfen in mehreren Listen sein. Eine Kundin, die vorher Newsletter-Abonnentin war, bleibt
deshalb zunaechst in `Newsletter` und wird zusaetzlich in `Customers` gelegt. Die Kampagnenlogik
passiert ueber Segmente, nicht ueber manuelles Entfernen aus Listen.

## Kontaktattribute

Diese Attribute sollten in Brevo angelegt werden:

```text
NEWSLETTER_OPT_IN  boolean
CUSTOMER_STATUS    text      prospect | customer
CONTACT_TYPE       text      lead | customer | affiliate | customer_affiliate
FIRST_SOURCE       text      newsletter | checkout | affiliate | import
LAST_ORDER_DATE    date
LAST_ORDER_AMOUNT  number
TOTAL_ORDERS       number
TOTAL_SPENT        number
AFFILIATE_STATUS   text      pending | active | rejected | suspended | inactive
AFFILIATE_NAME     text
```

Der Code ist fehlertolerant: Wenn Attribute in Brevo noch nicht existieren, wird der Kontakt trotzdem
in die jeweilige Liste synchronisiert und der Attribut-Teil uebersprungen.

## Shop-Events

### Newsletter-Anmeldung

Route: `POST /api/newsletter`

- validiert E-Mail und Zustimmung
- upsertet Kontakt in Brevo
- fuegt Kontakt zu `BREVO_LIST_ID` hinzu
- setzt Attribute:
  - `NEWSLETTER_OPT_IN = true`
  - `CUSTOMER_STATUS = prospect`
  - `CONTACT_TYPE = lead`
  - `FIRST_SOURCE = newsletter`

### Bestellung

Route: `POST /api/affiliate/order-events` mit `event = checkout_completed`

- upsertet Kontakt in Brevo, wenn `customer_email` vorhanden ist
- fuegt Kontakt zu `BREVO_CUSTOMERS_LIST_ID` hinzu
- setzt Attribute:
  - `CUSTOMER_STATUS = customer`
  - `CONTACT_TYPE = customer`
  - `LAST_ORDER_DATE`
  - `LAST_ORDER_AMOUNT`
  - optional `TOTAL_ORDERS`
  - optional `TOTAL_SPENT`

Die Bestellung wird nicht blockiert, wenn Brevo kurzzeitig fehlschlaegt. Der Fehler wird geloggt,
Affiliate-Attribution und Provisionen laufen weiter.

### Affiliate-Freigabe

Route/Flow: Admin-Freigabe oder direkte DB-Freigabe mit Status-Event

- upsertet Kontakt in Brevo, wenn `BREVO_AFFILIATES_LIST_ID` gesetzt ist
- fuegt Kontakt zur Affiliate-Liste hinzu
- setzt Attribute:
  - `CONTACT_TYPE = affiliate`
  - `AFFILIATE_STATUS = active`
  - `AFFILIATE_NAME`
  - optional `FIRSTNAME`
  - optional `LASTNAME`

## Empfohlene Segmente

- `Newsletter Leads`: in `Newsletter` und `CUSTOMER_STATUS` ist nicht `customer`
- `Marketable Customers`: in `Customers` und nicht abgemeldet
- `Recent Customers`: in `Customers` und `LAST_ORDER_DATE` innerhalb der letzten 30/60 Tage
- `Inactive Customers`: in `Customers` und letzter Kauf aelter als 90 Tage
- `Affiliate Candidates`: in `Customers` und `TOTAL_ORDERS >= 2` oder `TOTAL_SPENT >= X`
- `All Marketing Contacts`: `Newsletter` oder `Customers`, dedupliziert und nicht abgemeldet

## Monatlicher Rhythmus

### Newsletter Leads

Zwei Mails pro Monat:

- Monatsanfang: Brand, Story, Lookbook, Community, Inspiration
- Monatsmitte/-ende: Produktfokus, Drop, Restock oder Einstiegsangebot

Die erste Welcome-Serie fuer neue Newsletter-Leads ist in
`docs/email-automation-newsletter-welcome.md` ausgearbeitet.

### Customers

Ein bis zwei gezielte Mails pro Monat:

- Early Access
- Restock
- Cross-Sell passend zu bisherigen Kaeufen
- Review-/Feedback-Anfrage
- Einladung ins Affiliate-Programm fuer starke Kundinnen und Kunden

### All Audience

Nur fuer groessere Anlaesse:

- neuer Drop
- Sale
- Collab
- Event
- Affiliate-Programm Launch

## Env-Variablen

```bash
BREVO_API_KEY=...
BREVO_SENDER_EMAIL=...
BREVO_SENDER_NAME="Blazed Outfitters"
BREVO_LIST_ID=...
BREVO_CUSTOMERS_LIST_ID=5
BREVO_AFFILIATES_LIST_ID=...
```

`RESEND_API_KEY` wird fuer Newsletter nicht mehr benoetigt.
