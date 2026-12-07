// Vorschau der E-Mails ohne Versand: node preview.js  ->  preview-*.html
import { writeFileSync } from "node:fs";
import { renderMail } from "./mailTemplate.js";
import { inquiryMail, callbackMail } from "./index.js";
import { customerConfirmation, newsletterDoiMail, newsletterWelcomeMail, newsletterOwnerMail } from "./mailTemplate.js";
const now = new Date().toISOString();
const samples = {
  angebot: inquiryMail({ name: "Max Mustermann", email: "max@beispiel.at", phone: "+43 664 1234567", clientType: "privat", notes: "Bitte mit Montage im Raum Steyr.\nAm besten vormittags.", total: 538, createdAt: now,
    items: [{ name: "UniFi Switch Lite 8 PoE – PoE-Switch mit 4× PoE+", qty: 1, price: 150 }, { name: "Reolink RLC-811A 4K Außenkamera", qty: 2, price: 194 }] }),
  rueckruf: callbackMail({ name: "Maria Huber", email: "maria@beispiel.at", phone: "0664 9876543", sector: "gewerblich", time: "abend", note: "WLAN im Büro bricht ständig ab.", createdAt: now }),
  kontakt: callbackMail({ source: "kontakt", name: "Andreas Rettenegger", email: "office@it-market.at", phone: "", subject: "Allgemeine Anfrage", message: "Test Template", createdAt: now }),
  erstberatung: callbackMail({ source: "erstberatung", name: "Josef Gruber", email: "josef@beispiel.at", phone: "+43 7255 12345", subject: "Videoüberwachung", message: "Haus mit Garage, 3–4 Kameras.", createdAt: now }),
};
samples["kunde-angebot"] = customerConfirmation(samples.angebot);
samples["kunde-kontakt"] = customerConfirmation(samples.kontakt);
samples["newsletter-doi"] = newsletterDoiMail({ email: "max@beispiel.at", token: "doi_1765141234_abc1234", date: "07.12.2026, 22:00 Uhr" });
samples["newsletter-willkommen"] = newsletterWelcomeMail({ email: "max@beispiel.at", date: "07.12.2026, 22:01 Uhr" });
samples["newsletter-info"] = newsletterOwnerMail({ email: "max@beispiel.at", source: "Blog Ratgeber Sidebar", createdAt: "07.12.2026, 22:00 Uhr", date: "07.12.2026, 22:01 Uhr" });
for (const [k, m] of Object.entries(samples)) { writeFileSync(`preview-${k}.html`, renderMail(m)); console.log(k, "→", m.subject); }
