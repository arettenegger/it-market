# Gestaltete Benachrichtigungs-E-Mails einrichten (einmalig, ca. 15 Minuten)

Bei jeder neuen Anfrage auf it-market.at (Warenkorb, Rückruf, Kontaktformular,
Erstberatung) verschickt eine kleine Firebase-Funktion eine gestaltete E-Mail
über euer eigenes Postfach. Der Code liegt im Ordner `functions`.

Alle Befehle in der **Eingabeaufforderung** oder **PowerShell** ausführen.

## 1. Neuesten Stand holen

```
cd C:\it-market
git pull
```

## 2. Firebase-Werkzeug installieren und anmelden

```
npm install -g firebase-tools
firebase login
```

Im Browser mit dem Google-Konto anmelden, dem das Firebase-Projekt gehört.

## 3. Einstellungen prüfen

`functions\.env` enthält Region (`APP_REGION=europe-west3`, Frankfurt), Absender,
Empfänger und den Mailserver (AppRiver: `smtp.ch.exg7.exghost.com`, Port 587).
Mehrere Empfänger bei `MAIL_TO` mit Komma trennen.

## 4. Pakete installieren

```
cd functions
npm install
cd ..
```

## 5. Passwort hinterlegen

```
firebase functions:secrets:set SMTP_PASSWORD
```

Erst wenn „Enter a value for SMTP_PASSWORD“ erscheint, das Passwort des Postfachs
aus `MAIL_FROM` eingeben und Enter drücken. Es wird verschlüsselt in Firebase
gespeichert und steht nirgends im Code. Nach einer Passwortänderung den Befehl
wiederholen und neu hochladen.

## 6. Hochladen

```
firebase deploy --only functions
```

Beim ersten Mal fragt Firebase, ob einige Google-Cloud-Dienste aktiviert werden
sollen (Cloud Functions, Cloud Build, Artifact Registry, Eventarc, Secret Manager):
jeweils mit **y** bestätigen. Das dauert ein paar Minuten.

## 7. Testen

Auf https://it-market.at/kontakt/ eine Testnachricht schicken. Innerhalb weniger
Sekunden kommt die neue E-Mail. Solange Formspree noch aktiv ist, kommt zusätzlich
die alte E-Mail – Formspree wird entfernt, sobald die neue zuverlässig ankommt.

## Wenn keine E-Mail kommt

```
firebase functions:log
```

zeigt die Fehlermeldung (z. B. falsches Passwort oder falsche Region).

## Vorschau ohne Versand

```
cd functions
node preview.js
```

erzeugt `preview-angebot.html`, `preview-rueckruf.html` usw. zum Ansehen im Browser.

## Lieferanten-Check (memorypc, notebooksbilliger, Reolink, Ubiquiti Store, UGREEN, QNAP, Cyberport)

Produkte mit einem **Lieferanten-Link** (Feld im Admin unter „Artikelnummer“) werden
täglich um 06:15 und 14:15 Uhr automatisch beim Lieferanten geprüft
(unterstützt: memorypc.de, notebooksbilliger.de, reolink.com, eu.store.ui.com, ai-de.ugreen.com,
eustore.qnap.com, cyberport.at)
(Funktion `supplierCheckScheduled`). Zusätzlich gibt es im Admin über der
Produktliste den Button **„Lieferanten jetzt prüfen“** (Funktion `supplierCheckOnRequest`).

Was passiert:
- Verfügbarkeit und Lieferzeit des Produkts werden automatisch gesetzt
  (Bearbeitungszeit beim Lieferanten + 2–3 Werktage Versand; notebooksbilliger gibt
  keine Bearbeitungszeit an – dort werden bei „Auf Lager“ 1–2 Tage angenommen,
  bei Reolink 2–4 und beim Ubiquiti Store 1–3 Tage. Ubiquiti-Preise sind netto;
  beim Ubiquiti Store wird die Variante aus `?variant=` im Link geprüft, sonst die EU-Version;
  bei UGREEN (Shopify) die Variante aus `?variant=<Nummer>`, sonst die erste, 1–3 Tage angenommen;
  beim QNAP eStore sind die Preise netto, 1–3 Tage angenommen; änderbar über
  `SUPPLIER_EXTRA_DAYS` in `functions/.env`, z. B. `SUPPLIER_EXTRA_DAYS=3-4`).
- Ändert sich Verfügbarkeit oder Preis, kommt eine E-Mail an `MAIL_TO`.
- Der Stand jeder Prüfung liegt in Firestore unter `shop_data/supplier_status`.

Einmalig nach dem Update neu veröffentlichen:

```
firebase deploy --only functions
```

Beim ersten Mal fragt Firebase eventuell, ob **Cloud Scheduler** aktiviert werden
soll – mit „Ja“ bestätigen (für den Zeitplan nötig, im Blaze-Tarif praktisch kostenlos).
