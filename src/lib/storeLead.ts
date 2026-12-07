// Speichert Kontakt-/Erstberatungs-Anfragen zusätzlich in Firestore (Collection "callbacks").
// Dadurch erscheinen sie im Admin unter „Rückrufwünsche“ und lösen die gestaltete
// Benachrichtigungs-E-Mail aus (Firebase-Funktion mailOnCallback).
// Firebase wird erst beim Absenden nachgeladen, nicht beim Seitenaufbau.
export async function storeLead(lead: {
  source: "kontakt" | "erstberatung";
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message?: string;
}): Promise<boolean> {
  try {
    const { saveCallback } = await import("./leadsService");
    // Ohne Verbindung würde Firestore ewig warten: nach 15 s als Fehler werten.
    const timeout = new Promise<never>((_, rej) => setTimeout(() => rej(new Error("Zeitüberschreitung")), 15000));
    const label = lead.source === "kontakt" ? "Kontaktformular" : "Erstberatung (Startseite)";
    await Promise.race([timeout, saveCallback({
      ...lead,
      phone: lead.phone || "",
      subject: lead.subject || "",
      message: (lead.message || "").slice(0, 4000),
      // Kurzfassung für die Liste im Admin
      topic: `${label} · E-Mail: ${lead.email}${lead.subject ? ` · ${lead.subject}` : ""}${lead.message ? ` – ${lead.message.slice(0, 300)}` : ""}`,
      date: new Date().toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" }),
      status: "Offen",
    })]);
    return true;
  } catch (err) {
    console.error("Anfrage konnte nicht in Firestore gespeichert werden:", err);
    return false;
  }
}
