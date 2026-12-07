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

## 3. Standort der Datenbank prüfen

```
firebase firestore:databases:get default
```

In der Ausgabe steht **Location**. Öffne `functions\.env` mit dem Editor und
trage bei `FUNCTION_REGION` ein:

| Location (Ausgabe) | FUNCTION_REGION |
|---|---|
| `eur3` | `europe-west1` |
| `nam5` | `us-central1` |
| etwas anderes, z. B. `europe-west3` | genau diesen Wert |

In `functions\.env` stehen auch Absender (`MAIL_FROM`) und Empfänger (`MAIL_TO`).
Voreingestellt ist beides `support@it-market.at`. Mehrere Empfänger mit Komma trennen.

## 4. Pakete installieren

```
cd functions
npm install
cd ..
```

## 5. Passwort des Postfachs hinterlegen

```
firebase functions:secrets:set SMTP_PASSWORD
```

Das Passwort des Postfachs aus `MAIL_FROM` eingeben (hPanel → E-Mails →
Postfach). Es wird verschlüsselt in Firebase gespeichert und steht nirgends im Code.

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
