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

Die Datenbank liegt in `europe-west3` (Frankfurt) – das ist in `functions\.env`
schon eingetragen. Versendet wird über **Brevo**; die Domain it-market.at ist dort
bereits bestätigt.

In Brevo: **Einstellungen → SMTP & API → Reiter „SMTP“**. Dort steht der
**SMTP-Login** (z. B. `8a1b2c001@smtp-brevo.com`). Öffne `functions\.env` mit dem
Editor und trage ihn bei `SMTP_USER=` ein.

Absender (`MAIL_FROM`) und Empfänger (`MAIL_TO`) sind `support@it-market.at`.
Mehrere Empfänger mit Komma trennen.

## 4. Pakete installieren

```
cd functions
npm install
cd ..
```

## 5. SMTP-Schlüssel hinterlegen

In Brevo unter **SMTP & API → SMTP** auf **„SMTP-Schlüssel generieren“** klicken,
Name z. B. „it-market Website“, und den Schlüssel kopieren (er wird nur einmal angezeigt).

```
firebase functions:secrets:set SMTP_PASSWORD
```

Den Schlüssel einfügen (beim Einfügen sieht man nichts) und Enter drücken. Er wird
verschlüsselt in Firebase gespeichert und steht nirgends im Code.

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
