import React, { useState } from "react";
import {
  ArrowRight, Play, Youtube, Camera, Wifi, HardDrive, Home, Radio, Monitor, Plus, Phone, Mail, MapPin, ShoppingBag, CheckCircle2,
} from "lucide-react";
import { BlogPost, Category, Product, HomeVideo, formatPrice, isBlogPostLive, youtubeId } from "../types";
import { CATEGORIES } from "../data";
import { productSlug, blogSlug } from "../lib/slug";
import { storeLead } from "../lib/storeLead";

// Startseiten-Abschnitte nach dem Redesign-Prototyp (unter dem Kopfbereich).

const H2 = "font-display font-semibold text-3xl sm:text-4xl text-[#111216] leading-tight";
const LEAD = "text-lg text-slate-600 leading-relaxed max-w-[62ch] mt-3";
const WRAP = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";

const CAT_INFO: Record<string, { icon: React.ElementType; title: string; text: string }> = {
  kameras: { icon: Camera, title: "IP-Kameras", text: "4K-Kameras für innen und außen – PoE, WLAN, Akku/Solar oder 4G, Aufzeichnung ohne Abo." },
  netzwerke: { icon: Wifi, title: "Netzwerk & WLAN", text: "WiFi-7-Access-Points, PoE-Switches und Gateways von UniFi – für Haus, Büro und Betrieb." },
  nas: { icon: HardDrive, title: "NAS & eigene Cloud", text: "UGREEN, Synology und TerraMaster für Backups, Fotos und Kamera-Aufzeichnung." },
  smarthome: { icon: Home, title: "Smart Home", text: "Shelly-Steckdosen, Licht, Video-Türklingeln und Wetterstation – nachrüstbar, Home-Assistant-tauglich." },
  hotspot: { icon: Radio, title: "Hotspot & Richtfunk", text: "Gäste-WLAN mit Login-Seite und Zugangscodes, Outdoor-WLAN und Funkbrücken bis 5 km." },
  "pc-hardware": { icon: Monitor, title: "PC-Hardware", text: "Office- und Gaming-PCs mit AMD Ryzen und Intel – fertig eingerichtet." },
};
const CAT_ORDER = ["kameras", "netzwerke", "nas", "smarthome", "hotspot", "pc-hardware"];

const FAQ = [
  ["Wie bekomme ich ein Angebot?", "Rufen Sie an, schreiben Sie eine E-Mail oder nutzen Sie das Formular unten. Sie können auch im Shop Produkte zusammenstellen und als Anfrage schicken. Sie erhalten ein schriftliches Angebot – auf Wunsch inklusive Montage."],
  ["Fallen monatliche Abo- oder Lizenzgebühren an?", "Für die Kameras in unserem Sortiment nicht: Die Aufzeichnung läuft lokal auf microSD-Karte oder auf einem NAS bei Ihnen zu Hause. Optionale Cloud-Dienste der Hersteller brauchen Sie dafür nicht."],
  ["Was bedeutet PoE (Power over Ethernet)?", "Strom und Daten laufen über ein einziges Netzwerkkabel. Für Außenkameras heißt das: keine Steckdose an der Hauswand nötig, und die Verbindung ist stabiler als über WLAN."],
  ["Wo werden meine Aufnahmen gespeichert?", "Bei Ihnen – auf der Speicherkarte der Kamera oder zentral auf einem NAS im Haus. Unterwegs sehen Sie das Live-Bild und die Aufnahmen über die App am Handy."],
  ["Montieren Sie auch, wenn ich die Hardware schon habe?", "Sprechen Sie uns einfach an. Wir sehen uns vorhandene Geräte an und sagen Ihnen ehrlich, ob sie sich sinnvoll einbinden lassen."],
];

const QUIZ: [string, string[]][] = [
  ["Was möchten Sie absichern?", ["Einfamilienhaus", "Wohnung / Innenraum", "Betrieb oder Büro", "Baustelle / Lager"]],
  ["Gibt es Strom oder Netzwerk am Montageort?", ["Netzwerkkabel möglich", "Nur Steckdose / WLAN", "Weder noch", "Weiß ich nicht"]],
  ["Wie viele Kameras ungefähr?", ["1–2", "3–4", "5–8", "Mehr als 8"]],
];
function recommend([w, p, n]: number[]): string[] {
  const L: string[] = [];
  if (p === 2) L.push(w === 3 ? "4G-Kamera mit Solarpanel – arbeitet ohne Strom- und Internetanschluss" : "Akku-Kamera mit Solarpanel – kein Kabel nötig");
  else if (p === 1) L.push(w === 1 ? "WLAN-Innenkamera mit Live-Bild aufs Handy" : "WLAN-Kamera in 4K mit Aufzeichnung auf microSD");
  else L.push("4K-PoE-Kameras – Strom und Bild über ein Kabel, am stabilsten");
  if (n >= 1 && p !== 2) L.push(p === 0 || p === 3 ? "PoE-Switch, damit alle Kameras zentral versorgt werden" : "gutes WLAN am Montageort – eventuell ein zusätzlicher Access Point");
  if (n >= 2 || w === 2) L.push("NAS als zentraler Speicher für alle Aufnahmen im Haus");
  else L.push("Aufzeichnung lokal auf microSD-Karte, ohne Abo");
  if (p === 3) L.push("Vor-Ort-Termin, um Kabelwege und Montageorte zu prüfen");
  return L;
}

const TOPICS = ["Videoüberwachung", "WLAN / Netzwerk", "NAS / Datensicherung", "Smart Home", "Hotspot / Gäste-WLAN", "PC / Sonstiges"];

interface HomeSectionsProps {
  categories?: Category[];
  products: Product[];
  blogPosts: BlogPost[];
  onSelectCategory: (categoryName: string) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty?: number) => void;
  onOpenBlogPage: () => void;
  onOpenArticle?: (post: BlogPost) => void;
  videos?: HomeVideo[];
}

export default function HomeSections({
  categories, products, blogPosts, onSelectCategory, onOpenProduct, onAddToCart, onOpenBlogPage, onOpenArticle, videos = [],
}: HomeSectionsProps) {
  const [playing, setPlaying] = useState<string | null>(null);
  const vids = videos.map((v) => ({ ...v, id: youtubeId(v.url) })).filter((v) => v.id).slice(0, 3);
  const [answers, setAnswers] = useState<number[]>([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", topic: TOPICS[0], msg: "" });
  const [errors, setErrors] = useState<{ name?: string; email?: string; phone?: string }>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const cats = (categories && categories.length ? categories : CATEGORIES);
  const catCards = CAT_ORDER.map((id) => {
    const c = cats.find((x) => x.id === id) || CATEGORIES.find((x) => x.id === id);
    return c ? { id, name: c.name, ...CAT_INFO[id] } : null;
  }).filter(Boolean) as { id: string; name: string; icon: React.ElementType; title: string; text: string }[];

  const top = products.filter((p) => p.isBestseller).slice(0, 4);
  const posts = blogPosts.filter((p) => isBlogPostLive(p)).slice(0, 3);

  const toContact = (topic: string, msg: string) => {
    setForm((f) => ({ ...f, topic, msg }));
    const el = document.getElementById("kontakt");
    if (el) {
      const off = (document.getElementById("main-header")?.offsetHeight || 80) + 12;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: "smooth" });
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err: typeof errors = {};
    if (!form.name.trim()) err.name = "Bitte geben Sie Ihren Namen an.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) err.email = form.email.trim() ? "Bitte prüfen Sie die E-Mail-Adresse." : "Bitte geben Sie Ihre E-Mail-Adresse an.";
    if (form.phone.replace(/[^\d]/g, "").length < 6) err.phone = "Bitte geben Sie Ihre Telefonnummer an.";
    setErrors(err);
    const first = err.name ? "f-name" : err.email ? "f-email" : err.phone ? "f-phone" : "";
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }
    setStatus("sending");
    const stored = storeLead({ source: "erstberatung", name: form.name, email: form.email, phone: form.phone, subject: form.topic, message: form.msg });
    try {
      const r = await fetch("https://formspree.io/f/mpqvkzkr", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `Erstberatung: ${form.topic} – ${form.name}`,
          Formular: "Startseite – Kostenlose Erstberatung",
          Name: form.name,
          "E-Mail": form.email,
          _replyto: form.email,
          Telefon: form.phone,
          Thema: form.topic,
          Nachricht: form.msg || "-",
          Datum: new Date().toLocaleString("de-DE"),
        }),
      });
      const ok = r.ok || (await stored);
      setStatus(ok ? "sent" : "error");
      if (ok) setForm({ name: "", email: "", phone: "", topic: TOPICS[0], msg: "" });
    } catch {
      if (await stored) { setStatus("sent"); setForm({ name: "", email: "", phone: "", topic: TOPICS[0], msg: "" }); return; }
      setStatus("error");
    }
  };

  const k = answers.length;
  const input = "w-full min-h-12 rounded-xl border-[1.5px] border-black/10 bg-white px-3.5 py-3 text-base text-[#111216] focus:border-[#5b3df5] focus:outline-none focus:ring-[3px] focus:ring-[#ddd6ff]";

  return (
    <>
      {/* Schwerpunkte */}
      <section aria-label="Schwerpunkte" className={`${WRAP} grid grid-cols-1 md:grid-cols-2 gap-5 -mt-px pt-10 sm:pt-14`}>
        {[
          { pill: "Videoüberwachung", h: "Sicher ohne Cloud-Abo", p: "4K-Kameras von Reolink, Aufzeichnung lokal auf microSD oder NAS – inklusive Montage.", go: "Kamera-Berater starten", icon: Camera, act: () => document.getElementById("konfigurator")?.scrollIntoView({ behavior: "smooth" }), cls: "from-[#fdf2f3] to-[#f6e7ea]" },
          { pill: "WiFi 7", h: "WLAN bis ins Obergeschoss", p: "UniFi-Access-Points mit WiFi 7 – einzeln bestellt oder fertig montiert.", go: "Zu den Netzwerk-Produkten", icon: Wifi, act: () => onSelectCategory(cats.find((c) => c.id === "netzwerke")?.name || "Netzwerke"), cls: "from-[#f2f0ff] to-[#e8e4ff]" },
        ].map((t) => (
          <button key={t.h} onClick={t.act} className={`group relative overflow-hidden text-left rounded-[28px] p-7 sm:p-9 bg-gradient-to-br ${t.cls} border border-black/5 hover:-translate-y-0.5 transition-transform cursor-pointer`}>
            <span className="inline-block text-sm font-medium bg-white/80 border border-black/5 rounded-full px-3 py-1">{t.pill}</span>
            <h3 className="font-display font-semibold text-2xl sm:text-[28px] text-[#111216] mt-4">{t.h}</h3>
            <p className="text-slate-600 text-[17px] mt-2 max-w-[42ch]">{t.p}</p>
            <span className="inline-flex items-center gap-1.5 mt-5 font-display font-medium text-[#ab0310]">{t.go} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></span>
            <t.icon className="absolute -right-4 -bottom-6 w-40 h-40 text-[#111216]/[.06]" aria-hidden="true" strokeWidth={1.2} />
          </button>
        ))}
      </section>

      {/* Ablauf */}
      <section aria-labelledby="ablauf-h" className="py-16 sm:py-24">
        <div className={WRAP}>
          <h2 id="ablauf-h" className={H2}>So läuft Ihr Projekt ab</h2>
          <p className={LEAD}>Ein Ansprechpartner vom ersten Anruf bis zur Wartung – ohne Weiterreichen.</p>
          <ol className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-0 mt-10">
            {[["Beratung", "Kostenloses Erstgespräch am Telefon oder bei Ihnen vor Ort."], ["Planung", "Kamerapositionen, WLAN-Abdeckung und Speicher – schriftlich mit Angebot."], ["Montage", "Fachgerechter Einbau, Verkabelung und Einrichtung der Apps auf Ihrem Handy."], ["Betreuung", "Updates, Erweiterungen und Hilfe, wenn etwas nicht läuft."]].map(([h, p], i, arr) => (
              <li key={h} className="relative pl-16 md:pl-0 md:pr-6">
                <span className="absolute left-0 top-[-4px] md:static grid place-items-center w-11 h-11 rounded-full bg-white border-2 border-[#c8102e] text-[#c8102e] font-display font-semibold text-lg md:mb-3.5 relative z-[1]">{i + 1}</span>
                {i < arr.length - 1 && <span className="hidden md:block absolute top-[22px] left-11 right-0 h-0.5 bg-black/10" aria-hidden="true" />}
                <h3 className="font-display font-semibold text-xl text-[#111216]">{h}</h3>
                <p className="text-slate-600 mt-1.5">{p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Leistungen und Produkte */}
      <section id="kategorien" aria-labelledby="leist-h" className="py-16 sm:py-24 bg-slate-50">
        <div className={WRAP}>
          <h2 id="leist-h" className={H2}>Leistungen und Produkte</h2>
          <p className={LEAD}>Wir verkaufen nur, was wir selbst einbauen und betreuen würden – abgestimmt aufeinander, damit Kamera, Netzwerk und Speicher zusammenpassen.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
            {catCards.map((c) => (
              <a key={c.id} href={`/kategorie/${c.id}/`} onClick={(e) => { e.preventDefault(); onSelectCategory(c.name); }}
                className="group flex flex-col gap-2.5 bg-white border border-black/[.08] rounded-[20px] p-6 no-underline hover:border-[#5b3df5] hover:-translate-y-0.5 transition-all">
                <span className="grid place-items-center w-[52px] h-[52px] rounded-[14px] bg-[#f0edff] text-[#5b3df5]"><c.icon className="w-7 h-7" strokeWidth={1.6} /></span>
                <h3 className="font-display font-semibold text-xl text-[#111216] mt-1">{c.title}</h3>
                <p className="text-slate-600">{c.text}</p>
                <span className="mt-auto pt-2 inline-flex items-center gap-1.5 font-display font-medium text-[15px] text-[#5b3df5]">Ansehen <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Kamera-Berater */}
      <section id="konfigurator" aria-labelledby="berater-h" className="py-16 sm:py-24">
        <div className={`${WRAP} grid grid-cols-1 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] gap-10 lg:gap-14 items-start`}>
          <div>
            <h2 id="berater-h" className={H2}>Welche Kameralösung passt zu Ihnen?</h2>
            <p className={LEAD}>Drei kurze Fragen, dann sehen Sie eine erste Empfehlung. Die genaue Planung machen wir gemeinsam – gerne direkt bei Ihnen vor Ort.</p>
            <p className="text-slate-500 mt-3">Ihre Antworten werden nur in diesem Fenster ausgewertet und nicht gespeichert.</p>
          </div>
          <div className="bg-white border border-black/[.08] rounded-[18px] p-6 sm:p-8 shadow-[0_20px_50px_rgba(17,18,22,.08)]" aria-live="polite">
            <div className="flex gap-1.5 mb-5" aria-hidden="true">
              {QUIZ.map((_, j) => <i key={j} className={`flex-1 h-1.5 rounded ${j <= k ? "bg-gradient-to-r from-[#c8102e] to-[#5b3df5]" : "bg-black/10"}`} />)}
            </div>
            {k < QUIZ.length ? (
              <>
                <div className="text-sm text-slate-500">Frage {k + 1} von {QUIZ.length}</div>
                <h3 className="font-display font-semibold text-[22px] text-[#111216] mt-1 mb-5">{QUIZ[k][0]}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {QUIZ[k][1].map((o, j) => (
                    <button key={o} onClick={() => setAnswers([...answers, j])} className="min-h-14 text-left px-4 py-3 rounded-xl border-[1.5px] border-black/10 bg-white text-[#111216] font-medium hover:border-[#5b3df5] hover:bg-slate-50 transition-colors cursor-pointer">{o}</button>
                  ))}
                </div>
                <div className="flex justify-between items-center mt-5 gap-3">
                  <span className="text-sm text-slate-500">Unverbindlich und anonym</span>
                  {k > 0 && <button onClick={() => setAnswers(answers.slice(0, -1))} className="font-display font-medium text-[15px] text-[#5b3df5] min-h-11 cursor-pointer">← Zurück</button>}
                </div>
              </>
            ) : (
              <>
                <div className="text-sm text-slate-500">Ihre erste Empfehlung</div>
                <h3 className="font-display font-semibold text-[22px] text-[#111216] mt-1">{QUIZ[0][1][answers[0]]}, {QUIZ[2][1][answers[2]]} Kamera{answers[2] ? "s" : ""}</h3>
                <ul className="list-disc pl-5 my-4 space-y-1 text-slate-700">{recommend(answers).map((r) => <li key={r}>{r}</li>)}</ul>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button onClick={() => toContact("Videoüberwachung", `Kamera-Berater: ${QUIZ[0][1][answers[0]]}, ${QUIZ[1][1][answers[1]]}, ${QUIZ[2][1][answers[2]]} Kameras.`)}
                    className="bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold px-6 py-3 rounded-full cursor-pointer">Diese Empfehlung besprechen</button>
                  <button onClick={() => setAnswers([])} className="font-display font-medium text-[15px] text-[#5b3df5] min-h-11 cursor-pointer">Neu starten</button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Häufig gewählt */}
      {top.length > 0 && (
        <section id="bestseller" aria-labelledby="prod-h" className="py-16 sm:py-24 bg-slate-50">
          <div className={WRAP}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="prod-h" className={H2}>Häufig gewählt</h2>
                <p className={LEAD}>Online anfragen oder als Teil eines Angebots mit Montage.</p>
              </div>
              <a href="/#kategorien" onClick={(e) => { e.preventDefault(); document.getElementById("kategorien")?.scrollIntoView({ behavior: "smooth" }); }} className="border border-black/15 hover:border-[#5b3df5] rounded-full px-5 py-2.5 font-medium text-[#111216] no-underline">Alle Kategorien</a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
              {top.map((p) => {
                const img = !!p.image && (p.image.startsWith("http") || p.image.startsWith("data:"));
                const href = `/produkt/${productSlug(p)}/`;
                const open = (e: React.MouseEvent) => { e.preventDefault(); onOpenProduct(p); };
                return (
                  <article key={p.id} className="bg-white border border-black/[.08] rounded-[20px] overflow-hidden flex flex-col group">
                    <a href={href} onClick={open} className="aspect-[4/3] grid place-items-center p-6 bg-[radial-gradient(70%_70%_at_50%_45%,#fff_0%,#f1f2f4_100%)]">
                      {img && <img src={p.image} alt={p.imageAlt || p.name} className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform" loading="lazy" decoding="async" referrerPolicy="no-referrer" />}
                    </a>
                    <div className="p-5 pt-4 flex flex-col gap-1.5 flex-1">
                      <span className="text-sm text-slate-500">{p.category}</span>
                      <a href={href} onClick={open} className="no-underline"><h3 className="font-display font-medium text-[17px] leading-snug text-[#111216] group-hover:text-[#ab0310] line-clamp-2">{p.name}</h3></a>
                      <div className="font-display font-semibold text-[22px] text-[#111216] mt-auto pt-2 whitespace-nowrap">
                        {formatPrice(p.price)} €{p.oldPrice && p.oldPrice > p.price ? <s className="font-sans font-normal text-[15px] text-slate-400 ml-1.5">{formatPrice(p.oldPrice)} €</s> : null}
                      </div>
                      <small className="text-[13px] text-slate-500">inkl. MwSt., zzgl. Versand · {p.shippingStatus || "5–7 Werktage"}</small>
                      <div className="grid gap-2 mt-3">
                        <button onClick={() => onAddToCart(p)} className="min-h-11 rounded-full bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"><ShoppingBag className="w-4 h-4" /> In den Warenkorb</button>
                        <button onClick={() => toContact("Videoüberwachung", `Angebot mit Montage: ${p.name}`)} className="min-h-11 rounded-full border border-black/15 hover:border-[#5b3df5] text-[#111216] font-semibold cursor-pointer">Mit Montage</button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Vertrauen */}
      <section id="vertrauen" aria-labelledby="trust-h" className="py-16 sm:py-24">
        <div className={`${WRAP} grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start`}>
          <div>
            <h2 id="trust-h" className={H2}>Ein Betrieb aus der Region – kein anonymer Versandhändler</h2>
            <p className={LEAD}>IT-MARKET ist der Shop von IT-Service Rettenegger in Reichraming. Wir planen, montieren und betreuen Videoüberwachung, Netzwerke und Smart Home für Privatkunden und kleine Betriebe im Bezirk Steyr-Land.</p>
            <div className="glow-dark text-white rounded-[22px] p-7 mt-7 overflow-hidden">
              <h3 className="font-display font-semibold text-xl">Andreas &amp; Doris Rettenegger</h3>
              <p className="text-[#d4d5dc] mt-2.5">Persönliche Beratung statt Hotline-Warteschleife. Auf YouTube zeigen wir unter „bewacht und vernetzt“, wie wir Kameras, WLAN und NAS einrichten.</p>
            </div>
            <ul className="flex flex-wrap gap-2.5 mt-8" aria-label="Hersteller im Sortiment">
              {["Ubiquiti UniFi", "Reolink", "Synology", "UGREEN", "TerraMaster", "MikroTik", "TP-Link Omada", "Shelly"].map((b) => (
                <li key={b} className="px-4 py-2 border border-black/10 rounded-full font-display font-medium text-[15px] text-slate-600">{b}</li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
            {[["Ohne Abo", "Aufzeichnung lokal auf microSD oder NAS – keine monatlichen Cloud-Gebühren."], ["Ihre Daten bleiben bei Ihnen", "Videos und Backups liegen im eigenen Haus, nicht auf fremden Servern."], ["Markenhardware", "Geprüfte Komponenten mit voller Herstellergarantie."], ["Angebot per E-Mail", "Sie stellen Ihre Anfrage zusammen und bekommen ein unverbindliches Angebot."]].map(([h, p]) => (
              <div key={h} className="border-t-[3px] border-[#c8102e] pt-3.5">
                <h3 className="font-display font-semibold text-xl text-[#111216]">{h}</h3>
                <p className="text-slate-600 mt-1.5">{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* YouTube: Videos laden erst nach Klick (youtube-nocookie), vorher keine Verbindung zu YouTube */}
      {vids.length > 0 && (
        <section id="videos" aria-labelledby="vid-h" className="py-16 sm:py-24 bg-slate-50">
          <div className={WRAP}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="vid-h" className={H2}>So machen wir das – auf YouTube</h2>
                <p className={LEAD}>Auf unserem Kanal „bewacht und vernetzt“ zeigen wir, wie wir Kameras, WLAN und NAS einrichten.</p>
              </div>
              <a href="https://www.youtube.com/@BewachtVernetzt" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-black/15 hover:border-[#5b3df5] rounded-full px-5 py-2.5 font-medium text-[#111216] no-underline">
                <Youtube className="w-5 h-5 text-[#c8102e]" /> Zum Kanal
              </a>
            </div>
            <div className={`grid grid-cols-1 ${vids.length > 1 ? "md:grid-cols-2" : ""} ${vids.length > 2 ? "lg:grid-cols-3" : ""} gap-5 mt-10`}>
              {vids.map((v) => (
                <figure key={v.id} className="bg-white border border-black/[.08] rounded-[20px] overflow-hidden">
                  <div className="relative aspect-video bg-[#0c0d10]">
                    {playing === v.id ? (
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`}
                        title={v.title || "YouTube-Video"}
                        className="absolute inset-0 w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <button type="button" onClick={() => setPlaying(v.id)} className="group absolute inset-0 w-full h-full cursor-pointer" aria-label={`Video abspielen: ${v.title || "YouTube-Video"}`}>
                        {v.thumb ? (
                          <img src={v.thumb} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" decoding="async" />
                        ) : (
                          <span className="absolute inset-0" style={{ background: "radial-gradient(45% 60% at 85% 15%, rgba(200,16,46,.55), transparent 70%), radial-gradient(50% 70% at 10% 95%, rgba(91,61,245,.5), transparent 70%), #0c0d10" }} aria-hidden="true" />
                        )}
                        <span className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" aria-hidden="true" />
                        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center w-16 h-16 rounded-full bg-[#ab0310] group-hover:bg-[#86020c] text-white shadow-lg transition-colors">
                          <Play className="w-7 h-7 translate-x-0.5" fill="currentColor" />
                        </span>
                      </button>
                    )}
                  </div>
                  <figcaption className="p-5">
                    <h3 className="font-display font-semibold text-lg text-[#111216] leading-snug">{v.title}</h3>
                    {playing !== v.id && <p className="text-sm text-slate-500 mt-1.5">Mit Klick wird das Video von YouTube geladen. <a href="/datenschutz" className="underline hover:text-[#ab0310]">Datenschutz</a></p>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Ratgeber */}
      {posts.length > 0 && (
        <section id="ratgeber" aria-labelledby="rat-h" className={`py-16 sm:py-24 ${vids.length ? "" : "bg-slate-50"}`}>
          <div className={WRAP}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="rat-h" className={H2}>Ratgeber aus der Praxis</h2>
                <p className={LEAD}>Erklärt so, wie wir es auch beim Kunden erklären.</p>
              </div>
              <a href="/blog" onClick={(e) => { e.preventDefault(); onOpenBlogPage(); }} className="border border-black/15 hover:border-[#5b3df5] rounded-full px-5 py-2.5 font-medium text-[#111216] no-underline">Alle Artikel</a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10">
              {posts.map((p) => (
                <a key={p.id} href={`/blog/${blogSlug(p)}`} onClick={(e) => { e.preventDefault(); onOpenArticle ? onOpenArticle(p) : onOpenBlogPage(); }}
                  className="group bg-white border border-black/[.08] rounded-2xl overflow-hidden flex flex-col no-underline hover:border-[#5b3df5] transition-colors">
                  {p.image && <img src={p.image} alt="" className="aspect-[16/9] w-full object-cover" loading="lazy" decoding="async" referrerPolicy="no-referrer" />}
                  <div className="p-6 flex flex-col gap-2.5 flex-1">
                    <span className="text-sm text-slate-500">{[p.category, p.date, p.readTime].filter(Boolean).join(" · ")}</span>
                    <h3 className="font-display font-semibold text-lg text-[#111216] leading-snug">{p.title}</h3>
                    <p className="text-slate-600 line-clamp-3">{p.excerpt}</p>
                    <span className="mt-auto pt-1 font-display font-medium text-[15px] text-[#5b3df5]">Weiterlesen →</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Häufige Fragen */}
      <section id="faq" aria-labelledby="faq-h" className={`py-16 sm:py-24 ${vids.length ? "bg-slate-50" : ""}`}>
        <div className={WRAP}>
          <h2 id="faq-h" className={`${H2} text-center`}>Häufige Fragen</h2>
          <div className="max-w-[860px] mx-auto mt-10">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group border-b border-black/10">
                <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer min-h-16 flex items-center justify-between gap-4 py-3 font-display font-medium text-lg text-[#111216]">
                  {q}<Plus className="w-5 h-5 shrink-0 text-[#5b3df5] transition-transform group-open:rotate-45" aria-hidden="true" />
                </summary>
                <p className="text-slate-600 pb-5 max-w-[70ch]">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Kontakt */}
      <section id="kontakt" aria-labelledby="kontakt-h" className="glow-dark text-white py-16 sm:py-24">
        <div className={`${WRAP} grid grid-cols-1 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] gap-10 lg:gap-16`}>
          <div>
            <h2 id="kontakt-h" className="font-display font-semibold text-3xl sm:text-4xl leading-tight">Kostenlose Erstberatung anfragen</h2>
            <p className="text-lg text-[#d4d5dc] mt-3 max-w-[52ch]">Beschreiben Sie kurz, was Sie vorhaben. Wir melden uns persönlich – meist innerhalb eines Werktags – und vereinbaren bei Bedarf einen Termin vor Ort.</p>
            <ul className="mt-7 grid gap-3.5">
              <li className="flex items-center gap-3"><Phone className="w-5 h-5 text-[#ff8a95]" /><a href="tel:+43725521100" className="hover:underline">+43 7255 211 00</a></li>
              <li className="flex items-center gap-3"><Mail className="w-5 h-5 text-[#ff8a95]" /><a href="mailto:support@it-market.at" className="hover:underline">support@it-market.at</a></li>
              <li className="flex items-center gap-3"><MapPin className="w-5 h-5 text-[#ff8a95]" />Reichraming, Bezirk Steyr-Land, Oberösterreich</li>
            </ul>
          </div>
          <form onSubmit={submit} noValidate {...({ toolname: "erstberatung_anfragen", tooldescription: "Füllt die Anfrage für eine kostenlose Erstberatung bei IT-MARKET (Reichraming) aus. Name, E-Mail und Telefon sind Pflicht. Abgeschickt wird erst, wenn die Person selbst auf Anfrage senden klickt." } as Record<string, string>)} className="bg-white/90 backdrop-blur-xl border border-white/60 text-[#111216] rounded-[18px] p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {status === "sent" ? (
              <div className="sm:col-span-2 flex gap-3 items-start bg-emerald-50 border border-emerald-400 rounded-xl p-4" role="status">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>Danke! Ihre Anfrage ist angekommen. Wir melden uns persönlich bei Ihnen.</p>
              </div>
            ) : (
              <>
                <label className="sm:col-span-2 grid gap-1.5 font-semibold text-[15px]">Name *
                  <input id="f-name" name="name" {...({ toolparamdescription: "Vor- und Nachname" } as Record<string, string>)} className={input} autoComplete="name" required value={form.name} aria-invalid={!!errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  {errors.name && <span className="text-sm font-normal text-red-700">{errors.name}</span>}
                </label>
                <label className="grid gap-1.5 font-semibold text-[15px]">E-Mail *
                  <input id="f-email" name="email" type="email" {...({ toolparamdescription: "E-Mail-Adresse für die Antwort" } as Record<string, string>)} className={input} autoComplete="email" required value={form.email} aria-invalid={!!errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  {errors.email && <span className="text-sm font-normal text-red-700">{errors.email}</span>}
                </label>
                <label className="grid gap-1.5 font-semibold text-[15px]">Telefon *
                  <input id="f-phone" name="telefon" type="tel" {...({ toolparamdescription: "Telefonnummer für den Rückruf" } as Record<string, string>)} className={input} autoComplete="tel" required value={form.phone} aria-invalid={!!errors.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  {errors.phone && <span className="text-sm font-normal text-red-700">{errors.phone}</span>}
                </label>
                <label className="sm:col-span-2 grid gap-1.5 font-semibold text-[15px]">Worum geht es?
                  <select name="thema" {...({ toolparamdescription: "Thema der Anfrage" } as Record<string, string>)} className={input} value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
                </label>
                <label className="sm:col-span-2 grid gap-1.5 font-semibold text-[15px]">Ihre Nachricht <span className="font-normal text-sm text-slate-500">z. B. Haus, Garage, zwei Einfahrten</span>
                  <textarea name="nachricht" {...({ toolparamdescription: "Worum geht es genau? Optional." } as Record<string, string>)} rows={4} className={input} value={form.msg} onChange={(e) => setForm({ ...form, msg: e.target.value })} />
                </label>
                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-slate-500">* Pflichtfelder. Ihre Angaben verwenden wir nur für diese Anfrage.</span>
                  <button type="submit" disabled={status === "sending"} className="bg-[#ab0310] hover:bg-[#86020c] disabled:opacity-60 text-white font-semibold px-7 py-3.5 rounded-full cursor-pointer">
                    {status === "sending" ? "Wird gesendet …" : "Anfrage senden"}
                  </button>
                </div>
                {status === "error" && <p className="sm:col-span-2 text-sm text-red-700" role="alert">Das Senden hat nicht geklappt. Bitte rufen Sie uns an oder schreiben Sie an support@it-market.at.</p>}
              </>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
