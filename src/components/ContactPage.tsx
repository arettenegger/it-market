import React, { useEffect, useState } from "react";
import { storeLead } from "../lib/storeLead";
import { Mail, Phone, MapPin, Clock, CheckCircle2, PhoneCall, Copy, Check, ChevronRight, ArrowRight } from "lucide-react";

interface ContactPageProps {
  onBackToHome: () => void;
  onOpenCallback?: () => void;
}

const WRAP = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";
const INPUT = "w-full min-h-12 rounded-xl border-[1.5px] border-black/10 bg-white px-3.5 py-3 text-base text-[#111216] placeholder-slate-400 focus:border-[#ab0310] focus:outline-none focus:ring-[3px] focus:ring-[#fbe3e6]";
const LABEL = "grid gap-1.5 font-semibold text-[15px] text-[#111216]";
const TOPICS = ["Allgemeine Anfrage", "Videoüberwachung", "WLAN / Netzwerk", "NAS / Datensicherung", "Smart Home", "Hotspot / Gäste-WLAN", "PC / Sonstiges", "Technischer Support"];
const MAPS = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Sulzbachstraße 2, 4462 Reichraming");

export default function ContactPage({ onBackToHome, onOpenCallback }: ContactPageProps) {
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", subject: TOPICS[0], message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Vorbelegung aus Links wie /kontakt/?leistung=Windows-Neuinstallation
  useEffect(() => {
    try {
      const l = new URLSearchParams(window.location.search).get("leistung");
      if (l) setFormData((f) => ({ ...f, subject: "PC / Sonstiges", message: f.message || `Anfrage zu: ${l.slice(0, 120)}\n\n` }));
    } catch { /* ohne Vorbelegung */ }
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText("support@it-market.at");
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setErrorMessage("Bitte füllen Sie alle Pflichtfelder aus (*).");
      return;
    }
    setIsSubmitting(true);
    setErrorMessage("");
    // Speichern in Firestore löst die Benachrichtigungs-E-Mail aus (Firebase-Funktion mailOnCallback)
    try {
      const ok = await storeLead({ source: "kontakt", name: formData.name, email: formData.email, phone: formData.phone, subject: formData.subject, message: formData.message });
      if (ok) {
        setSubmitted(true);
        setFormData({ name: "", email: "", phone: "", subject: TOPICS[0], message: "" });
      } else {
        setErrorMessage("Das Senden hat nicht geklappt. Bitte versuchen Sie es erneut oder schreiben Sie uns direkt an support@it-market.at.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const row = "flex items-start gap-4 py-5 border-b border-black/[.08] last:border-b-0";
  const icon = "grid place-items-center w-11 h-11 rounded-[12px] bg-[#fdf0f1] text-[#ab0310] shrink-0";

  return (
    <div className="bg-white">
      {/* Kopf */}
      <section className="bg-slate-50 border-b border-black/5">
        <div className={`${WRAP} pt-8 pb-12 sm:pb-16`}>
          <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1 text-sm text-slate-500 mb-8">
            <a href="/" onClick={(e) => { e.preventDefault(); onBackToHome(); }} className="py-2 hover:text-[#ab0310] cursor-pointer">Start</a>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
            <span className="text-slate-800 font-medium">Kontakt</span>
          </nav>
          <h1 className="font-display font-semibold text-4xl sm:text-5xl text-[#111216] leading-tight">Kontakt</h1>
          <p className="text-lg text-slate-600 leading-relaxed max-w-[60ch] mt-4">
            Sie erreichen uns direkt – ohne Hotline und Warteschleife. Erzählen Sie uns kurz, was Sie vorhaben.
            Wir melden uns meist innerhalb eines Werktags.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-20">
        <div className={`${WRAP} grid lg:grid-cols-[1fr_1.35fr] gap-10 lg:gap-16 items-start`}>
          {/* Kontaktwege */}
          <div>
            <h2 className="font-display font-semibold text-2xl text-[#111216]">So erreichen Sie uns</h2>
            <div className="mt-4">
              <div className={row}>
                <span className={icon}><Phone className="w-5 h-5" /></span>
                <div className="min-w-0">
                  <a href="tel:+43725521100" className="inline-block py-1 font-display font-semibold text-xl text-[#111216] hover:text-[#ab0310]">+43 7255 211 00</a>
                  <p className="text-slate-600 flex items-center gap-1.5"><Clock className="w-4 h-4 text-slate-400" aria-hidden="true" /> Mo–Fr, 08:00–18:00 Uhr</p>
                </div>
              </div>
              <div className={row}>
                <span className={icon}><Mail className="w-5 h-5" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <a href="mailto:support@it-market.at" className="inline-block py-1 font-display font-semibold text-xl text-[#111216] hover:text-[#ab0310] break-all">support@it-market.at</a>
                    <button onClick={handleCopyEmail} className="grid place-items-center w-10 h-10 rounded-lg text-slate-500 hover:text-[#ab0310] hover:bg-black/[.04] cursor-pointer" aria-label="E-Mail-Adresse kopieren">
                      {copiedEmail ? <Check className="w-4 h-4 text-[#ab0310]" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-slate-600">Für Anfragen, Angebote und Fragen zu Ihrer Anlage.</p>
                </div>
              </div>
              {onOpenCallback && (
                <div className={row}>
                  <span className={icon}><PhoneCall className="w-5 h-5" /></span>
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-xl text-[#111216] py-1">Rückruf zur Wunschzeit</p>
                    <p className="text-slate-600">Sie nennen uns die Zeit – wir rufen zurück. Kostenlos und unverbindlich.</p>
                    <button onClick={onOpenCallback} className="mt-3 inline-flex items-center gap-1.5 py-2 font-display font-medium text-[15px] text-[#ab0310] hover:text-[#86020c] cursor-pointer">
                      Rückruf anfordern <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
              <div className={row}>
                <span className={icon}><MapPin className="w-5 h-5" /></span>
                <div className="min-w-0">
                  <p className="font-display font-semibold text-xl text-[#111216] py-1">IT-Service Rettenegger</p>
                  <p className="text-slate-600">Sulzbachstraße 2, 4462 Reichraming</p>
                  <p className="text-slate-600">Beratung und Montage im Bezirk Steyr-Land und Umgebung</p>
                  <a href={MAPS} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 py-2 font-display font-medium text-[15px] text-[#ab0310] hover:text-[#86020c]">
                    In Google Maps öffnen <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Formular */}
          <div className="bg-white border border-black/[.08] rounded-[24px] p-6 sm:p-8 shadow-[0_30px_60px_-40px_rgba(17,18,22,.35)]">
            {submitted ? (
              <div className="text-center py-8" role="status">
                <span className="grid place-items-center w-16 h-16 rounded-full bg-[#fdf0f1] text-[#ab0310] mx-auto"><CheckCircle2 className="w-8 h-8" /></span>
                <h2 className="font-display font-semibold text-2xl text-[#111216] mt-5">Danke – Ihre Nachricht ist angekommen.</h2>
                <p className="text-slate-600 mt-2 max-w-md mx-auto">Wir melden uns persönlich per E-Mail oder Telefon bei Ihnen. Eine Bestätigung ist unterwegs in Ihr Postfach.</p>
                <button onClick={() => setSubmitted(false)} className="mt-6 min-h-11 px-5 rounded-full border border-black/15 hover:border-[#ab0310]/40 font-semibold text-[#111216] cursor-pointer">
                  Weitere Nachricht senden
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="grid sm:grid-cols-2 gap-4">
                <h2 className="sm:col-span-2 font-display font-semibold text-2xl text-[#111216]">Nachricht schreiben</h2>
                {errorMessage && (
                  <p role="alert" className="sm:col-span-2 p-3.5 rounded-xl bg-[#fdf0f1] text-[#8a0a17] text-[15px]">{errorMessage}</p>
                )}
                <label htmlFor="cp-name" className={`${LABEL} sm:col-span-2`}>Name *
                  <input id="cp-name" name="name" type="text" required autoComplete="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={INPUT} />
                </label>
                <label htmlFor="cp-email" className={LABEL}>E-Mail *
                  <input id="cp-email" name="email" type="email" required autoComplete="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={INPUT} />
                </label>
                <label htmlFor="cp-phone" className={LABEL}><span>Telefon <span className="font-normal text-slate-500 text-sm">(optional)</span></span>
                  <input id="cp-phone" name="telefon" type="tel" autoComplete="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className={INPUT} />
                </label>
                <label htmlFor="cp-topic" className={`${LABEL} sm:col-span-2`}>Worum geht es?
                  <select id="cp-topic" name="thema" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} className={INPUT}>
                    {TOPICS.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>
                <label htmlFor="cp-msg" className={`${LABEL} sm:col-span-2`}>Ihre Nachricht * <span className="font-normal text-sm text-slate-500">z. B. Haus, Garage, zwei Einfahrten</span>
                  <textarea id="cp-msg" name="nachricht" rows={5} required value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} className={`${INPUT} resize-y`} />
                </label>
                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-1">
                  <p className="text-sm text-slate-500 max-w-[40ch]">* Pflichtfelder. Ihre Angaben verwenden wir nur für diese Anfrage.</p>
                  <button type="submit" disabled={isSubmitting} className="min-h-12 px-7 rounded-full bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
                    {isSubmitting ? "Wird gesendet …" : <>Anfrage senden <ArrowRight className="w-4 h-4" /></>}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
