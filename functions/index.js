// Firebase Cloud Functions für it-market.at
// Schickt bei jeder neuen Anfrage (Warenkorb, Rückruf, Kontaktformular, Erstberatung)
// eine gestaltete Benachrichtigungs-E-Mail über das eigene Postfach.
import { onDocumentCreated, onDocumentUpdated } from "firebase-functions/v2/firestore";
import { defineSecret, defineString } from "firebase-functions/params";
import { logger } from "firebase-functions";
import { initializeApp } from "firebase-admin/app";
import nodemailer from "nodemailer";
import { renderMail, renderText, euro, customerConfirmation, newsletterDoiMail, newsletterWelcomeMail, newsletterOwnerMail } from "./mailTemplate.js";

initializeApp();

const SMTP_PASSWORD = defineSecret("SMTP_PASSWORD");
const MAIL_FROM = defineString("MAIL_FROM", { default: "support@it-market.at" });
const MAIL_TO = defineString("MAIL_TO", { default: "support@it-market.at" });
const SMTP_HOST = defineString("SMTP_HOST", { default: "smtp.ch.exg7.exghost.com" });
const SMTP_PORT = defineString("SMTP_PORT", { default: "587" });
// Anmeldename beim Mailserver, falls abweichend vom Absender (z. B. Brevo-SMTP-Login). Leer = MAIL_FROM.
const SMTP_USER = defineString("SMTP_USER", { default: "" });
// Eingangsbestätigung an den Kunden senden ("true"/"false")
const SEND_CONFIRMATION = defineString("SEND_CONFIRMATION", { default: "true" });

// Die Datenbank heißt bei diesem Projekt "default" (ohne Klammern).
const DATABASE = "default";
// Muss zum Standort der Firestore-Datenbank passen (functions/.env).
const REGION = process.env.APP_REGION || "europe-west3"; // FUNCTION_REGION ist von Firebase reserviert
const OPTS = { database: DATABASE, region: REGION, secrets: [SMTP_PASSWORD], retry: false, memory: "256MiB", maxInstances: 3 };

const fmtDate = (iso) => {
  const d = iso ? new Date(iso) : new Date();
  return (isNaN(d.getTime()) ? new Date() : d).toLocaleString("de-AT", {
    timeZone: "Europe/Vienna", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  }) + " Uhr";
};
const clip = (v, n = 4000) => String(v ?? "").slice(0, n);

/** Angebotsanfrage aus dem Warenkorb (Collection inquiries). */
export function inquiryMail(d) {
  const items = (Array.isArray(d.items) ? d.items : []).slice(0, 50).map((it) => ({
    name: clip(it.name, 200), qty: Number(it.qty) || 1, price: Number(it.price) || 0,
  }));
  const count = items.reduce((s, it) => s + it.qty, 0);
  const total = Number(d.total) || items.reduce((s, it) => s + it.qty * it.price, 0);
  return {
    badge: "Warenkorb",
    title: "Neue Angebotsanfrage",
    intro: `${count} ${count === 1 ? "Produkt" : "Produkte"} im Warenkorb – der Kunde wünscht ein Angebot per E-Mail.`,
    name: clip(d.name, 200), email: clip(d.email, 200), phone: clip(d.phone, 60),
    fields: [["Kundenart", d.clientType === "gewerbe" ? "Gewerbe" : d.clientType === "privat" ? "Privat" : clip(d.clientType, 60)]],
    message: clip(d.notes),
    items, total,
    date: fmtDate(d.createdAt),
    subject: `[IT-MARKET] Angebotsanfrage – ${clip(d.name, 80)} · ${count} ${count === 1 ? "Produkt" : "Produkte"} · ${euro(total)}`,
  };
}

/** Rückruf, Kontaktformular und Erstberatung (Collection callbacks, Feld source). */
export function callbackMail(d) {
  const base = { name: clip(d.name, 200), email: clip(d.email, 200), phone: clip(d.phone, 60), date: fmtDate(d.createdAt) };
  if (d.source === "kontakt") {
    return { ...base, badge: "Kontaktformular", title: "Neue Nachricht", intro: "Über das Kontaktformular auf it-market.at.",
      fields: [["Betreff", clip(d.subject, 200)]], message: clip(d.message),
      subject: `[IT-MARKET] Kontakt: ${clip(d.subject, 80) || "Nachricht"} – ${base.name}` };
  }
  if (d.source === "erstberatung") {
    return { ...base, badge: "Startseite", title: "Anfrage: Kostenlose Erstberatung", intro: "Über das Formular auf der Startseite von it-market.at.",
      fields: [["Thema", clip(d.subject, 200)]], message: clip(d.message),
      subject: `[IT-MARKET] Erstberatung: ${clip(d.subject, 80)} – ${base.name}` };
  }
  // Rückruf-Fenster ("Erstberatung anfragen" im Kopf der Seite) und ältere Einträge
  const structured = d.sector || d.time || d.note;
  return { ...base, badge: "Rückruf", title: "Neuer Rückrufwunsch", intro: "Bitte zurückrufen – angefragt über it-market.at.",
    fields: structured
      ? [["Bereich", { privat: "Privat", gewerbe: "Unternehmen / Gewerbe", gewerblich: "Unternehmen / Gewerbe" }[d.sector] || clip(d.sector, 60)],
         ["Rückruf", { sofort: "Schnellstmöglich", abend: "Heute Abend (17–20 Uhr)", morgen: "Morgen Vormittag" }[d.time] || clip(d.time, 60)]]
      : [["Thema", clip(d.topic, 500)]],
    message: clip(d.note),
    subject: `[IT-MARKET] Rückruf – ${base.name}${base.phone ? " · " + base.phone : ""}` };
}

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || ""));
function transporter() {
  const port = Number(SMTP_PORT.value()) || 587;
  return nodemailer.createTransport({
    host: SMTP_HOST.value(), port,
    secure: port === 465, // 465 = SSL, 587 = STARTTLS
    requireTLS: port !== 465,
    auth: { user: SMTP_USER.value() || MAIL_FROM.value(), pass: SMTP_PASSWORD.value() },
  });
}
const ownerTo = () => MAIL_TO.value().split(",").map((s) => s.trim()).filter(Boolean);

async function send(mail, ref) {
  const transport = transporter();
  const valid = isEmail(mail.email);
  await transport.sendMail({
    from: { name: "IT-MARKET Website", address: MAIL_FROM.value() },
    to: ownerTo(),
    ...(valid ? { replyTo: { name: mail.name || mail.email, address: mail.email } } : {}),
    subject: mail.subject,
    html: renderMail(mail),
    text: renderText(mail),
  });
  await ref.update({ mailSentAt: new Date().toISOString() }).catch(() => {});
  logger.info("Benachrichtigung gesendet", { subject: mail.subject });

  // Eingangsbestätigung an den Kunden (Antworten gehen an MAIL_TO)
  if (valid && SEND_CONFIRMATION.value() !== "false") {
    try {
      const c = customerConfirmation(mail);
      await transport.sendMail({
        from: { name: "IT-MARKET · IT-Service Rettenegger", address: MAIL_FROM.value() },
        to: { name: mail.name || mail.email, address: mail.email },
        replyTo: MAIL_TO.value().split(",")[0].trim(),
        subject: c.subject,
        html: renderMail(c),
        text: renderText(c),
      });
      await ref.update({ confirmationSentAt: new Date().toISOString() }).catch(() => {});
      logger.info("Eingangsbestätigung gesendet");
    } catch (e) {
      logger.error("Eingangsbestätigung fehlgeschlagen", { error: String(e) });
    }
  }
}

export const mailOnInquiry = onDocumentCreated({ ...OPTS, document: "inquiries/{id}" }, async (event) => {
  if (!event.data) return;
  await send(inquiryMail(event.data.data()), event.data.ref);
});

export const mailOnCallback = onDocumentCreated({ ...OPTS, document: "callbacks/{id}" }, async (event) => {
  if (!event.data) return;
  await send(callbackMail(event.data.data()), event.data.ref);
});

// ---------------- Newsletter (Double-Opt-In) ----------------

/** Neue Anmeldung: Bestätigungslink an den Interessenten. */
export const mailOnNewsletterSignup = onDocumentCreated({ ...OPTS, document: "newsletter_subscribers/{id}" }, async (event) => {
  if (!event.data) return;
  const d = event.data.data();
  if (d.status !== "pending" || !isEmail(d.email) || !d.token) return;
  const m = newsletterDoiMail({ email: clip(d.email, 200), token: clip(d.token, 100), date: fmtDate(d.createdAt) });
  await transporter().sendMail({
    from: { name: "IT-MARKET · IT-Service Rettenegger", address: MAIL_FROM.value() },
    to: m.email,
    replyTo: ownerTo()[0],
    subject: m.subject, html: renderMail(m), text: renderText(m),
  });
  await event.data.ref.update({ doiSentAt: new Date().toISOString() }).catch(() => {});
  logger.info("Newsletter-Bestätigungslink gesendet");
});

/** Bestätigt: Info an den Betrieb und Willkommens-E-Mail an den Abonnenten. */
export const mailOnNewsletterConfirm = onDocumentUpdated({ ...OPTS, document: "newsletter_subscribers/{id}" }, async (event) => {
  const before = event.data?.before?.data() || {};
  const after = event.data?.after?.data() || {};
  if (before.status === "confirmed" || after.status !== "confirmed" || !isEmail(after.email)) return;
  const date = fmtDate(after.confirmedAt);
  const transport = transporter();
  const owner = newsletterOwnerMail({ email: clip(after.email, 200), source: clip(after.source, 100), createdAt: after.createdAt ? fmtDate(after.createdAt) : "", date });
  await transport.sendMail({
    from: { name: "IT-MARKET Website", address: MAIL_FROM.value() }, to: ownerTo(),
    subject: owner.subject, html: renderMail(owner), text: renderText(owner),
  });
  try {
    const w = newsletterWelcomeMail({ email: clip(after.email, 200), date });
    await transport.sendMail({
      from: { name: "IT-MARKET · IT-Service Rettenegger", address: MAIL_FROM.value() }, to: w.email, replyTo: ownerTo()[0],
      subject: w.subject, html: renderMail(w), text: renderText(w),
    });
  } catch (e) {
    logger.error("Willkommens-E-Mail fehlgeschlagen", { error: String(e) });
  }
  logger.info("Newsletter-Bestätigung verarbeitet");
});
