// HTML-Vorlage für Benachrichtigungs-E-Mails (Anfragen von it-market.at).
// Tabellen-Layout mit Inline-Styles, damit es in Outlook, Gmail und am Handy gleich aussieht.

const SITE = "https://it-market.at";
const RED = "#c8102e";
const RED_DARK = "#ab0310";
const INK = "#111216";
const MUTED = "#6b6f7a";
const LINE = "#e7e8ec";

export const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const nl2br = (v) => esc(v).replace(/\r?\n/g, "<br>");
export const euro = (n) =>
  Number(n || 0).toLocaleString("de-DE", { style: "currency", currency: "EUR", minimumFractionDigits: 2 });
const telHref = (p) => "tel:" + String(p || "").replace(/[^\d+]/g, "");

const SOCIAL = [
  ["youtube", "YouTube", "https://www.youtube.com/@BewachtVernetzt"],
  ["facebook", "Facebook", "https://www.facebook.com/bewachtundvernetzt"],
  ["instagram", "Instagram", "https://www.instagram.com/support1085/"],
  ["linkedin", "LinkedIn", "https://www.linkedin.com/in/andreas-rettenegger-b026193aa/"],
];
const socialRow = () =>
  SOCIAL.map(([icon, label, href]) =>
    `<a href="${href}" style="display:inline-block;margin-right:8px;text-decoration:none"><img src="${SITE}/email/${icon}.png" width="36" height="36" alt="${label}" title="${label}" style="display:block;border:0"></a>`,
  ).join("");

/**
 * @param {object} m
 * @param {string} m.title        Überschrift, z. B. "Neue Angebotsanfrage"
 * @param {string} m.badge        Kleines Etikett über der Überschrift, z. B. "Warenkorb"
 * @param {string} m.intro        Ein Satz unter der Überschrift
 * @param {string} m.name
 * @param {string} [m.email]
 * @param {string} [m.phone]
 * @param {Array<[string,string]>} m.fields  weitere Angaben (Label, Wert)
 * @param {string} [m.message]    Freitext des Kunden
 * @param {Array<{name:string,qty:number,price:number}>} [m.items]
 * @param {number} [m.total]
 * @param {string} m.date
 */
export function renderMail(m) {
  const contactRows = Array.isArray(m.rows) ? m.rows.map(([k, v]) => [esc(k), nl2br(v)]) : [
    ["Name", esc(m.name || "–")],
    ["E-Mail", m.email ? `<a href="mailto:${esc(m.email)}" style="color:${RED_DARK};text-decoration:none">${esc(m.email)}</a>` : "–"],
    ["Telefon", m.phone ? `<a href="${telHref(m.phone)}" style="color:${RED_DARK};text-decoration:none">${esc(m.phone)}</a>` : "–"],
    ...(m.fields || []).filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "").map(([k, v]) => [esc(k), nl2br(v)]),
  ];

  const row = ([k, v], i) => `
              <tr>
                <td style="padding:10px 0;border-top:${i ? `1px solid ${LINE}` : "0"};width:130px;vertical-align:top;font:13px/1.5 Arial,Helvetica,sans-serif;color:${MUTED}">${k}</td>
                <td style="padding:10px 0;border-top:${i ? `1px solid ${LINE}` : "0"};vertical-align:top;font:15px/1.5 Arial,Helvetica,sans-serif;color:${INK}">${v}</td>
              </tr>`;

  const items = Array.isArray(m.items) && m.items.length
    ? `
          <tr><td style="padding:8px 32px 0">
            <div style="font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:${MUTED};padding:18px 0 10px">Gewünschte Produkte</div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid ${LINE};border-radius:10px">
              <tr style="background:#f6f6f8">
                <td style="padding:10px 12px;font:700 12px Arial,Helvetica,sans-serif;color:${MUTED}">Menge</td>
                <td style="padding:10px 12px;font:700 12px Arial,Helvetica,sans-serif;color:${MUTED}">Produkt</td>
                <td align="right" style="padding:10px 12px;font:700 12px Arial,Helvetica,sans-serif;color:${MUTED};white-space:nowrap">Einzelpreis</td>
                <td align="right" style="padding:10px 12px;font:700 12px Arial,Helvetica,sans-serif;color:${MUTED};white-space:nowrap">Summe</td>
              </tr>${m.items.map((it) => `
              <tr>
                <td style="padding:10px 12px;border-top:1px solid ${LINE};font:15px Arial,Helvetica,sans-serif;color:${INK}">${esc(it.qty)}×</td>
                <td style="padding:10px 12px;border-top:1px solid ${LINE};font:15px/1.4 Arial,Helvetica,sans-serif;color:${INK}">${esc(it.name)}</td>
                <td align="right" style="padding:10px 12px;border-top:1px solid ${LINE};font:15px Arial,Helvetica,sans-serif;color:${INK};white-space:nowrap">${euro(it.price)}</td>
                <td align="right" style="padding:10px 12px;border-top:1px solid ${LINE};font:700 15px Arial,Helvetica,sans-serif;color:${INK};white-space:nowrap">${euro(Number(it.price) * Number(it.qty))}</td>
              </tr>`).join("")}
              <tr style="background:#fdf2f3">
                <td colspan="3" align="right" style="padding:12px;border-top:1px solid ${LINE};font:700 15px Arial,Helvetica,sans-serif;color:${INK}">Gesamt (inkl. MwSt.)</td>
                <td align="right" style="padding:12px;border-top:1px solid ${LINE};font:700 17px Arial,Helvetica,sans-serif;color:${RED_DARK};white-space:nowrap">${euro(m.total)}</td>
              </tr>
            </table>
          </td></tr>`
    : "";

  const message = m.message && String(m.message).trim()
    ? `
          <tr><td style="padding:8px 32px 0">
            <div style="font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:${MUTED};padding:18px 0 10px">Nachricht</div>
            <div style="background:#f6f6f8;border-left:4px solid ${RED};border-radius:6px;padding:14px 16px;font:15px/1.6 Arial,Helvetica,sans-serif;color:${INK}">${nl2br(m.message)}</div>
          </td></tr>`
    : "";

  const btn = (href, label, primary) =>
    `<a href="${href}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 20px;border-radius:10px;font:700 14px Arial,Helvetica,sans-serif;text-decoration:none;${primary ? `background:${RED_DARK};color:#ffffff` : `background:#ffffff;color:${INK};border:1px solid #d5d6dc`}">${label}</a>`;
  const buttons = Array.isArray(m.cta) ? m.cta.map((c) => btn(esc(c.href), esc(c.label), c.primary)).join("") : m.customer ? [
    btn("tel:+43725521100", "Anrufen: +43 7255 211 00", true),
    btn(SITE, "it-market.at", false),
  ].join("") : [
    m.email ? btn(`mailto:${esc(m.email)}?subject=${encodeURIComponent("Ihre Anfrage bei IT-MARKET")}`, "Antworten", true) : "",
    m.phone ? btn(telHref(m.phone), "Anrufen", !m.email) : "",
    btn(`${SITE}/?admin=1`, "Im Admin öffnen", false),
  ].join("");

  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(m.title)}</title>
</head>
<body style="margin:0;padding:0;background:#f1f2f4">
  <div style="display:none;max-height:0;overflow:hidden">${m.customer || m.subscriber ? esc(m.intro) : `${esc(m.title)} von ${esc(m.name)}${m.phone ? " · " + esc(m.phone) : ""}`}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f2f4">
    <tr><td align="center" style="padding:24px 12px">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border-collapse:separate">
        <tr><td style="background:#ffffff;padding:22px 32px;border-bottom:1px solid ${LINE}">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td><a href="${SITE}"><img src="${SITE}/email/logo.png" width="119" height="48" alt="IT-MARKET" style="display:block;border:0"></a></td>
            <td align="right" style="font:13px Arial,Helvetica,sans-serif;color:${MUTED}">${esc(m.date)}</td>
          </tr></table>
        </td></tr>
        <tr><td style="height:4px;background:${RED};line-height:4px;font-size:0">&nbsp;</td></tr>
        <tr><td style="padding:28px 32px 4px">
          <div style="display:inline-block;background:#fdf2f3;color:${RED_DARK};border-radius:999px;padding:5px 12px;font:700 12px Arial,Helvetica,sans-serif;letter-spacing:.04em">${esc(m.badge)}</div>
          <h1 style="margin:14px 0 6px;font:700 24px/1.25 Arial,Helvetica,sans-serif;color:${INK}">${esc(m.title)}</h1>
          <p style="margin:0;font:15px/1.5 Arial,Helvetica,sans-serif;color:${MUTED}">${esc(m.intro)}</p>
        </td></tr>
        ${Array.isArray(m.rows) && !m.rows.length ? "" : `<tr><td style="padding:16px 32px 0">${m.customer ? `
          <div style="font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:${MUTED};padding:8px 0 4px">Ihre Angaben</div>` : ""}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${contactRows.map(row).join("")}
          </table>
        </td></tr>`}${items}${message}
        <tr><td style="padding:24px 32px ${m.note ? "8px" : "28px"}">${buttons}</td></tr>${m.note ? `
        <tr><td style="padding:0 32px 28px;font:13px/1.6 Arial,Helvetica,sans-serif;color:${MUTED}">${nl2br(m.note)}</td></tr>` : ""}
        <tr><td style="background:#f6f6f8;padding:20px 32px 6px">${socialRow()}</td></tr>
        <tr><td style="background:#f6f6f8;padding:8px 32px 18px;font:12px/1.6 Arial,Helvetica,sans-serif;color:${MUTED}">
          ${m.subscriber ? "Sie erhalten diese E-Mail, weil diese Adresse auf" : m.customer ? "Sie erhalten diese E-Mail, weil Sie auf" : "Automatische Benachrichtigung von"} <a href="${SITE}" style="color:${MUTED}">it-market.at</a>${m.subscriber ? " für den Newsletter eingetragen wurde." : m.customer ? " eine Anfrage gesendet haben. Bei Fragen einfach auf diese E-Mail antworten." : ""}<br>IT-Service Rettenegger · Sulzbachstraße 2 · 4462 Reichraming · +43 7255 211 00 · support@it-market.at
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/** Textfassung (für Mailprogramme ohne HTML und als Spam-Schutz). */
export function renderText(m) {
  const lines = [
    m.title, "".padEnd(m.title.length, "="), m.intro, "",
    ...(Array.isArray(m.rows) ? m.rows.map(([k, v]) => `${k}: ${v}`) : [
      `Name:    ${m.name || "–"}`,
      `E-Mail:  ${m.email || "–"}`,
      `Telefon: ${m.phone || "–"}`,
      ...(m.fields || []).filter(([, v]) => v && String(v).trim()).map(([k, v]) => `${k}: ${v}`),
    ]),
    ...(Array.isArray(m.cta) ? ["", ...m.cta.map((c) => `${c.label}: ${c.href}`)] : []),
    ...(m.note ? ["", m.note] : []),
  ];
  if (Array.isArray(m.items) && m.items.length) {
    lines.push("", "Gewünschte Produkte:");
    for (const it of m.items) lines.push(`  ${it.qty}× ${it.name} – ${euro(it.price)} (Summe ${euro(Number(it.price) * Number(it.qty))})`);
    lines.push(`  Gesamt (inkl. MwSt.): ${euro(m.total)}`);
  }
  if (m.message && String(m.message).trim()) lines.push("", "Nachricht:", m.message);
  lines.push("", m.customer || m.subscriber ? "IT-Service Rettenegger · +43 7255 211 00 · support@it-market.at · it-market.at" : `Admin: ${SITE}/?admin=1`, `Eingegangen: ${m.date}`);
  return lines.join("\n");
}

/** Eingangsbestätigung für den Kunden aus den Daten der internen Benachrichtigung. */
export function customerConfirmation(m) {
  const first = String(m.name || "").trim().split(/\s+/)[0];
  return {
    ...m,
    customer: true,
    badge: "Eingangsbestätigung",
    title: first ? `Vielen Dank, ${first}!` : "Vielen Dank für Ihre Anfrage!",
    intro: "Ihre Anfrage ist bei uns angekommen. Wir melden uns so rasch wie möglich persönlich bei Ihnen – telefonisch oder per E-Mail.",
    subject: "Ihre Anfrage bei IT-MARKET – Eingangsbestätigung",
  };
}

/** Newsletter: Bestätigungslink (Double-Opt-In) an den Interessenten. */
export function newsletterDoiMail({ email, token, date }) {
  const url = `${SITE}/?confirm_newsletter=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`;
  return {
    subscriber: true,
    badge: "Newsletter",
    title: "Bitte bestätigen Sie Ihre Anmeldung",
    intro: "Danke für Ihr Interesse am IT-MARKET-Newsletter mit Praxistipps zu Videoüberwachung, WLAN, NAS und Smart Home. Bitte bestätigen Sie mit einem Klick, dass Sie ihn erhalten möchten.",
    rows: [],
    cta: [{ href: url, label: "Anmeldung bestätigen", primary: true }],
    note: `Falls der Button nicht funktioniert, öffnen Sie diesen Link:\n${url}\n\nSie haben sich nicht angemeldet? Dann ignorieren Sie diese E-Mail einfach – ohne Bestätigung erhalten Sie keinen Newsletter.`,
    email, date,
    subject: "Bitte bestätigen Sie Ihre Newsletter-Anmeldung – IT-MARKET",
  };
}

/** Newsletter: Willkommen nach erfolgreicher Bestätigung. */
export function newsletterWelcomeMail({ email, date }) {
  return {
    subscriber: true,
    badge: "Newsletter",
    title: "Anmeldung bestätigt – willkommen!",
    intro: "Ab jetzt bekommen Sie unsere Praxistipps und Neuigkeiten aus Reichraming. Abmelden können Sie sich jederzeit mit einer kurzen Antwort auf eine unserer E-Mails.",
    rows: [],
    cta: [
      { href: `${SITE}/blog/`, label: "Zum Ratgeber", primary: true },
      { href: "https://www.youtube.com/@BewachtVernetzt", label: "YouTube-Kanal", primary: false },
    ],
    email, date,
    subject: "Willkommen beim IT-MARKET-Newsletter",
  };
}

/** Newsletter: Info an den Betrieb, wenn jemand bestätigt hat. */
export function newsletterOwnerMail({ email, source, createdAt, date }) {
  return {
    badge: "Newsletter",
    title: "Neue Newsletter-Anmeldung",
    intro: "Die Adresse wurde per Double-Opt-In bestätigt.",
    rows: [["E-Mail", email], ["Quelle", source || "Website"], ["Angemeldet", createdAt || "–"], ["Bestätigt", date]],
    cta: [{ href: `${SITE}/?admin=1`, label: "Im Admin öffnen", primary: false }],
    email, date,
    subject: `[IT-MARKET] Newsletter bestätigt – ${email}`,
  };
}
