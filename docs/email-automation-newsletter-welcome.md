# Newsletter Welcome Automation

Automation in Brevo: `Neue Abonnenten` / Automation ID `1`

## Ziel

Neue Newsletter-Leads sollen direkt nach der Anmeldung verstehen, wofuer Blazed Outfitters steht,
welche Produkte und Stories relevant sind und warum ein erster Kauf Sinn ergibt. Die Serie ist bewusst
ruhig, markenbildend und nicht rabattgetrieben.

## Trigger

Kontakt wird zur Newsletter-Liste hinzugefuegt:

```text
BREVO_LIST_ID
```

## Startfilter

```text
NEWSLETTER_OPT_IN = true
AND CONTACT_TYPE = lead
AND CUSTOMER_STATUS != customer
```

## Exit-Regel

Kontakt soll die Automation verlassen, sobald:

```text
CUSTOMER_STATUS = customer
```

Dadurch wechseln Kaeuferinnen und Kaeufer spaeter in die Customer-Serie.

## Mail 1 - Sofort nach Anmeldung

Timing: sofort

Ziel: Willkommen, Marke vorstellen, Erwartung setzen.

Betreff-Optionen:

- Willkommen im Inner Circle
- Du bist drin.
- Willkommen bei Blazed Outfitters

Empfohlener Betreff:

```text
Willkommen im Inner Circle
```

Preheader:

```text
Streetwear fuer Menschen mit Haltung. Schoen, dass du da bist.
```

CTA:

```text
Kollektion ansehen
```

CTA-Link:

```text
https://blazedoutfitters.com/shop
```

Mailtext:

```text
Hey,

willkommen bei Blazed Outfitters.

Wir bauen Streetwear fuer Menschen mit Haltung. Fuer alle, die Cannabis-Kultur modern denken:
ruhiger, hochwertiger, selbstbewusster. Ohne Klischees. Ohne Laerm. Mit Stil.

Ab jetzt bekommst du von uns ausgewaehlte Updates zu neuen Drops, Lookbooks, Restocks und Stories
aus der Blazed-Welt.

Wenn du direkt ein Gefuehl fuer die Marke bekommen willst, starte mit der aktuellen Kollektion.

[Kollektion ansehen]

Stay Blazed. Stay Low.

Blazed Outfitters
```

Brevo-Notizen:

- Branding ruhig und reduziert halten.
- Kein Rabatt in der ersten Mail erzwingen, ausser es gibt bereits einen aktiven First-Order-Code.
- Falls ein Rabatt genutzt wird, unterhalb des CTA als sekundären Hinweis platzieren.

## Mail 2 - Nach 3 Tagen

Timing: 3 Tage nach Mail 1

Ziel: Markenstory und Differenzierung.

Betreff-Optionen:

- Was Blazed anders macht
- Style over Stereotypes
- Nicht laut. Ueberzeugt.

Empfohlener Betreff:

```text
Was Blazed anders macht
```

Preheader:

```text
Cannabis-Kultur, neu erzaehlt. Als Streetwear, nicht als Klischee.
```

CTA:

```text
Unsere Story lesen
```

CTA-Link:

```text
https://blazedoutfitters.com/story
```

Mailtext:

```text
Hey,

Blazed Outfitters ist nicht entstanden, um noch ein Logo auf ein Shirt zu setzen.

Die Idee war einfacher: Cannabis-Kultur verdient eine bessere visuelle Sprache. Weniger billige
Klischees. Mehr Haltung. Mehr Qualitaet. Mehr Selbstverstaendnis.

Unsere Pieces sind fuer Menschen gemacht, die nicht erklaeren muessen, wer sie sind. Sie tragen es
einfach.

Wenn du wissen willst, warum wir diese Marke bauen, findest du die ganze Story hier:

[Unsere Story lesen]

Blazed Outfitters
```

Brevo-Notizen:

- Diese Mail sollte nicht produktlastig sein.
- Ein Lookbook-Bild oder Editorial-Bild passt besser als ein harter Produktbanner.

## Mail 3 - Nach 7 Tagen

Timing: 7 Tage nach Mail 2

Ziel: Produktnaehe, erster konkreter Kaufimpuls.

Betreff-Optionen:

- Dein erstes Piece?
- Ein guter Einstieg
- Pieces mit Haltung

Empfohlener Betreff:

```text
Dein erstes Piece?
```

Preheader:

```text
Ein paar Favoriten aus der aktuellen Kollektion.
```

CTA:

```text
Favoriten ansehen
```

CTA-Link:

```text
https://blazedoutfitters.com/shop
```

Mailtext:

```text
Hey,

wenn du neu bei Blazed bist, fang nicht kompliziert an.

Such dir ein Piece, das zu deinem Alltag passt. Etwas, das ruhig bleibt, aber trotzdem Haltung zeigt.
Ein Shirt, ein Hoodie, ein Detail, das nicht schreit und trotzdem gesehen wird.

Unsere aktuelle Kollektion ist genau dafuer gebaut: tragbar, bewusst, klar.

[Favoriten ansehen]

Wenn du unsicher bist, schau zuerst nach den Pieces, die du wirklich oft tragen wuerdest. Guter Stil
beginnt selten mit Uebertreibung.

Blazed Outfitters
```

Brevo-Notizen:

- Optional Produktblock mit 3 Artikeln einfuegen.
- Wenn Brevo dynamische Produkte aus WooCommerce spaeter sauber kann, hier Bestseller/Neuheiten nutzen.
- Bis dahin statische Shop-CTA verwenden.

## Mail 4 - Nach 14 Tagen

Timing: 14 Tage nach Mail 3

Ziel: letzter sanfter Reminder vor normalem Monatsrhythmus.

Betreff-Optionen:

- Ein letzter Impuls aus dem Inner Circle
- Bevor du wieder in den normalen Rhythmus gehst
- Noch ein Gedanke

Empfohlener Betreff:

```text
Ein letzter Impuls aus dem Inner Circle
```

Preheader:

```text
Danach bekommst du nur noch ausgewaehlte Updates von uns.
```

CTA:

```text
Jetzt entdecken
```

CTA-Link:

```text
https://blazedoutfitters.com/shop
```

Mailtext:

```text
Hey,

das ist die letzte Mail unserer kurzen Welcome-Serie.

Ab jetzt bekommst du nur noch ausgewaehlte Updates: neue Drops, Restocks, Lookbook-Momente und
gelegentliche Aktionen. Keine taeglichen Sales-Mails. Kein Druck.

Falls du Blazed Outfitters bisher nur angeschaut hast, ist jetzt ein guter Moment, die Kollektion
noch einmal in Ruhe zu entdecken.

[Jetzt entdecken]

Und wenn gerade nichts fuer dich dabei ist: alles gut. Wir bauen weiter.

Stay Blazed. Stay Low.

Blazed Outfitters
```

Brevo-Notizen:

- Diese Mail darf bewusst ruhig enden.
- Kein kuenstlicher Countdown, ausser es gibt eine echte Aktion.
- Danach Kontakt im normalen Segment `Newsletter Leads` lassen.

## Nach der Serie

Kontakt bleibt im Newsletter-Lead-Segment und bekommt maximal zwei reguläre Newsletter-Mails pro
Monat:

- Monatsanfang: Brand, Story, Lookbook, Community
- Monatsmitte/-ende: Produkt, Drop, Restock oder Angebot

Wenn der Kontakt kauft, setzt der Shop:

```text
CUSTOMER_STATUS = customer
CONTACT_TYPE = customer
```

Dann soll die Welcome-Serie stoppen und spaeter die Customer-Serie uebernehmen.

## Brevo-Setup Checkliste

1. Automation `Neue Abonnenten` oeffnen.
2. Trigger pruefen: Kontakt wird zur Newsletter-Liste hinzugefuegt.
3. Startfilter setzen:
   - `NEWSLETTER_OPT_IN = true`
   - `CONTACT_TYPE = lead`
   - `CUSTOMER_STATUS != customer`
4. Exit-/Abbruchregel setzen:
   - wenn `CUSTOMER_STATUS = customer`
5. Vier E-Mail-Schritte mit Wartezeiten anlegen:
   - sofort
   - 3 Tage
   - 7 Tage
   - 14 Tage
6. Jede Mail mit Abmeldelink/Footer pruefen.
7. Testkontakt durchlaufen lassen.
8. Automation erst aktivieren, wenn Testzustellung und Links passen.
