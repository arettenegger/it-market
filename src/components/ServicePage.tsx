import React from "react";
import { ArrowRight, Phone, ChevronRight, Check, MapPin, Laptop, Tag, Headphones, ShieldCheck, PowerOff, Gauge, Bug, HardDrive, MailWarning, MonitorSmartphone, MessageSquare, Search, Wrench } from "lucide-react";
import { ConfiguratorOption } from "../types";
import { ServiceList, slugId } from "./CategoryContent";

// Service-Landingpage /pc-service/ – Aufbau nach „Conversion + Vertrauen“ (UI/UX Pro Max):
// Hero mit klarer Aktion → Vertrauenspunkte → Einstieg über das Problem → Leistungen mit offenen Preisen
// → Ablauf → Einzugsgebiet → FAQ → Abschluss-CTA. Inhalte stehen im vorgerenderten HTML (SEO).

const WRAP = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";
const H2 = "font-display font-semibold text-3xl sm:text-4xl text-[#111216] leading-tight";
const LEAD = "text-lg text-slate-600 leading-relaxed max-w-[62ch] mt-3";
const PHONE = "+43 7255 211 00";
const PHONE_HREF = "tel:+43725521100";
const SITE = "https://it-market.at";

const PLACES = ["Steyr", "Reichraming", "Losenstein", "Ternberg", "Großraming", "Weyer", "Garsten", "Sierning", "Dietach", "Wolfern", "Bad Hall", "Kronstorf"];

const TRUST = [
  { icon: Laptop, title: "Alle Marken", text: "PCs, Laptops und Notebooks – egal, wo Sie sie gekauft haben." },
  { icon: Tag, title: "Feste Preise", text: "Sie sehen vorab, was eine Leistung kostet." },
  { icon: MapPin, title: "Vor Ort", text: "Bei Ihnen zu Hause oder im Betrieb im Bezirk Steyr-Land." },
  { icon: Headphones, title: "Fernwartung", text: "Kleine Probleme oft in Minuten per Fernzugriff gelöst." },
];

// Einstieg über das Problem: verlinkt auf den passenden Themenblock der Preisliste
const PROBLEMS = [
  { icon: PowerOff, title: "PC startet nicht oder zeigt Bluescreen", short: "PC startet nicht", group: "Diagnose & Reparatur" },
  { icon: Gauge, title: "PC oder Laptop ist sehr langsam – aufrüsten?", short: "Langsam – aufrüsten", group: "Installation & Aufrüstung" },
  { icon: Bug, title: "Viren, Werbefenster, seltsames Verhalten", short: "Viren & Werbung", group: "Diagnose & Reparatur" },
  { icon: HardDrive, title: "Datenrettung: Daten weg, Festplatte defekt", short: "Datenrettung", group: "Daten & Sicherheit" },
  { icon: MailWarning, title: "E-Mail geht nicht oder Umzug nötig", short: "E-Mail & Microsoft 365", group: "E-Mail & Microsoft 365" },
  { icon: MonitorSmartphone, title: "Windows neu installieren, PC einrichten", short: "Windows neu installieren", group: "Installation & Aufrüstung" },
];

const STEPS = [
  { icon: MessageSquare, title: "Anfragen", text: "Rufen Sie an oder schreiben Sie kurz, worum es geht. Wir melden uns meist innerhalb eines Werktags." },
  { icon: Search, title: "Diagnose & Preis", text: "Wir sehen uns das Gerät an – vor Ort, per Fernwartung oder bei uns – und sagen Ihnen, was es kostet." },
  { icon: Wrench, title: "Lösung & Übergabe", text: "Erst nach Ihrem OK legen wir los. Sie bekommen Ihr Gerät einsatzbereit zurück." },
];

// Bilder in /public/service/ (WebP, 720 + 1280 px breit, Seitenverhältnis 1280:714)
const IMG_W = 1280, IMG_H = 714;
const srcSet = (name: string) => `/service/${name}-720.webp 720w, /service/${name}-1280.webp 1280w`;
function Photo({ name, alt, sizes, className = "", eager = false }: { name: string; alt: string; sizes: string; className?: string; eager?: boolean }) {
  return (
    <img src={`/service/${name}-720.webp`} srcSet={srcSet(name)} sizes={sizes} width={IMG_W} height={IMG_H} alt={alt}
      loading={eager ? "eager" : "lazy"} decoding="async" {...(eager ? { fetchPriority: "high" as const } : {})}
      className={`block w-full h-full object-cover ${className}`} />
  );
}

const euro = (n: number) => (Number.isInteger(n) ? `${n} €` : `${n.toFixed(2).replace(".", ",")} €`);
const find = (list: ConfiguratorOption[], re: RegExp) => list.find((o) => re.test(o.name) && o.price > 0);

function buildFaq(services: ConfiguratorOption[]): [string, string][] {
  const diag = find(services, /diagnose/i);
  const onsite = find(services, /vor-ort|vor ort|anfahrt/i);
  const remote = find(services, /fernwartung/i);
  const rescue = find(services, /datenrettung/i);
  // „ab“-Preis nur aus echten Festpreisen (keine Stundensätze, keine Anfahrt)
  const fixed = services.filter((o) => o.price > 0 && !/\((pro|je) |pauschale|anfahrt/i.test(o.name)).map((o) => o.price);
  const faq: [string, string][] = [];
  if (fixed.length) faq.push(["Was kostet eine PC- oder Laptop-Reparatur?", `Das hängt vom Fehler ab. Für die häufigsten Arbeiten gibt es Festpreise ab ${euro(Math.min(...fixed))} – alle Preise stehen oben in der Liste.${diag ? ` Ist die Ursache unklar, starten wir mit einer Fehlerdiagnose um ${euro(diag.price)}.` : ""} Ersatzteile kommen dazu, Sie erfahren den Preis vorher.`]);
  faq.push(["Reparieren Sie auch Geräte, die nicht bei Ihnen gekauft wurden?", "Ja. Wir reparieren PCs, Laptops und Notebooks aller Marken – egal, wo Sie sie gekauft haben."]);
  faq.push(["Kommen Sie auch zu mir nach Hause oder in den Betrieb?", `Ja, in Steyr und im ganzen Bezirk Steyr-Land.${onsite ? ` Dafür verrechnen wir die Vor-Ort-Pauschale von ${euro(onsite.price)}${onsite.spec ? ` (${onsite.spec.replace(/\.$/, "")})` : ""}.` : ""}`]);
  if (remote) faq.push(["Geht es auch ohne Termin vor Ort?", `Viele Probleme lösen wir per Fernwartung – Sie brauchen nur eine Internetverbindung. Fernwartung kostet ${euro(remote.price)} pro Stunde${/15-?Min/i.test(remote.spec || "") ? ", abgerechnet im 15-Minuten-Takt" : ""}.`]);
  faq.push(["Lohnt sich die Reparatur bei einem älteren PC oder Laptop?", "Oft ja – eine SSD oder mehr Arbeitsspeicher machen ältere Geräte wieder spürbar schneller. Lohnt es sich nicht, sagen wir es Ihnen ehrlich, bevor Kosten für die Reparatur entstehen, und zeigen Alternativen wie ein passendes neues Gerät."]);
  if (rescue) faq.push(["Können Sie meine Daten retten?", `Häufig ja: Bei gelöschten oder formatierten Datenträgern versuchen wir es per Software (${euro(rescue.price)}). Bei mechanischen Schäden vermitteln wir an ein Speziallabor.`]);
  const win = find(services, /windows|neuinstall/i);
  const transfer = find(services, /daten.*(übertrag|migration)|alt auf neu/i);
  if (win) faq.push(["Was kostet es, Windows neu zu installieren?", `Die Windows-Neuinstallation inklusive Einrichtung kostet ${euro(win.price)}.${transfer ? ` Ihre Dateien sichern wir auf Wunsch vorher und spielen sie danach wieder auf (${euro(transfer.price)}).` : ""}`]);
  faq.push(["Welche Teile verrechnen Sie extra?", "Ersatzteile wie SSD, Arbeitsspeicher oder Netzteil kommen zum Preis der Leistung dazu. Sie erfahren den Preis vorher."]);
  return faq;
}

function jsonLd(services: ConfiguratorOption[], faq: [string, string][]) {
  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE}/pc-service/#service`,
    name: "PC- & Laptop-Reparatur in Steyr und Steyr-Land",
    serviceType: ["Computerreparatur", "Laptop-Reparatur", "Datenrettung", "IT-Service"],
    url: `${SITE}/pc-service/`,
    provider: { "@id": `${SITE}/#localbusiness` },
    areaServed: [{ "@type": "AdministrativeArea", name: "Bezirk Steyr-Land" }, ...PLACES.map((n) => ({ "@type": "City", name: n }))],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Leistungen & Preise",
      itemListElement: services.filter((o) => o.price > 0).map((o) => ({
        "@type": "Offer",
        price: o.price.toFixed(2),
        priceCurrency: "EUR",
        itemOffered: { "@type": "Service", name: o.name, ...(o.spec ? { description: o.spec } : {}) },
      })),
    },
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return JSON.stringify([service, faqLd]).replace(/</g, "\\u003c");
}

export default function ServicePage({ services, onBackToHome }: { services: ConfiguratorOption[]; onBackToHome: () => void }) {
  const faq = buildFaq(services);
  const diag = find(services, /diagnose/i);
  const remote = find(services, /fernwartung/i);
  const onsite = find(services, /vor-ort|vor ort|anfahrt/i);
  const quick = [
    diag && { label: "Fehlerdiagnose", value: euro(diag.price) },
    remote && { label: "Fernwartung", value: `${euro(remote.price)} / Std.` },
    onsite && { label: "Vor Ort", value: euro(onsite.price) },
  ].filter(Boolean) as { label: string; value: string }[];

  const ssd = find(services, /ssd/i);
  const ways = [
    { img: "aufruestung", title: "Aufrüsten & Reparieren", group: "Installation & Aufrüstung", price: ssd ? `ab ${euro(Math.min(ssd.price, ...services.filter((o) => /ram|arbeitsspeicher/i.test(o.name) && o.price > 0).map((o) => o.price)))}` : "",
      text: "SSD statt Festplatte, mehr Arbeitsspeicher oder ein defektes Bauteil tauschen – in unserer Werkstatt in Reichraming.",
      alt: "Einbau einer M.2-SSD in einen geöffneten Laptop auf der Werkbank" },
    { img: "vor-ort", title: "Vor-Ort-Service", group: "Vor Ort & Fernhilfe", price: onsite ? `${euro(onsite.price)} Anfahrt` : "",
      text: "Wir kommen zu Ihnen nach Hause oder in den Betrieb, richten ein und erklären in Ruhe – im ganzen Bezirk Steyr-Land.",
      alt: "Beratung am Küchentisch: Ein älteres Ehepaar bekommt seinen Laptop erklärt" },
    { img: "fernwartung", title: "Fernwartung", group: "Vor Ort & Fernhilfe", price: remote ? `${euro(remote.price)} / Std.` : "",
      text: "Kleine Probleme lösen wir oft in wenigen Minuten per Fernzugriff – ohne Anfahrt, abgerechnet im 15-Minuten-Takt.",
      alt: "Fernwartung am Arbeitsplatz mit Headset und zwei Bildschirmen" },
  ];

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(services, faq) }} />

      {/* Hero */}
      <section className="bg-slate-50 border-b border-black/5">
        <div className={`${WRAP} pt-6 pb-8 sm:pb-10 lg:pb-14 grid lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-14 items-center`}>
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1 text-sm text-slate-500 mb-5">
              <a href="/" onClick={(e) => { e.preventDefault(); onBackToHome(); }} className="py-2 hover:text-[#ab0310] cursor-pointer">Start</a>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
              <span className="text-slate-800 font-medium">PC-Service</span>
            </nav>
            <h1 className="font-display font-semibold text-4xl sm:text-5xl text-[#111216] leading-[1.1]">
              PC- &amp; Laptop-Reparatur in Steyr und Steyr-Land
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-[58ch] mt-4">
              Computer-Reparatur, Datenrettung, Aufrüstung und Windows-Neuinstallation – für PCs und Laptops aller Marken.
              Persönlich aus Reichraming, vor Ort bei Ihnen oder per Fernwartung. Mit festen Preisen statt Überraschungen.
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              <a href="/kontakt/?leistung=PC-Service" className="group/cta inline-flex items-center justify-center gap-2 min-h-12 px-7 rounded-full bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold no-underline shadow-[0_12px_28px_-12px_rgba(171,3,16,.8)] transition-[background-color,translate] hover:-translate-y-0.5">
                Service anfragen <ArrowRight className="w-4 h-4 transition-transform group-hover/cta:translate-x-1" />
              </a>
              <a href={PHONE_HREF} className="inline-flex items-center justify-center gap-2 min-h-12 px-6 rounded-full border border-black/15 hover:border-[#ab0310]/40 text-[#111216] font-semibold no-underline">
                <Phone className="w-4 h-4 text-[#ab0310]" /> {PHONE}
              </a>
            </div>
            <ul className="mt-6 grid grid-cols-2 sm:flex sm:flex-wrap gap-x-6 gap-y-2.5" aria-label="Darauf können Sie sich verlassen">
              {TRUST.map((t) => (
                <li key={t.title} title={t.text} className="flex items-center gap-2 text-[15px] font-semibold text-[#111216]">
                  <t.icon className="w-[18px] h-[18px] text-[#ab0310] shrink-0" strokeWidth={1.9} aria-hidden="true" /> {t.title}
                </li>
              ))}
            </ul>
          </div>
          {/* Werkstatt-Foto nur ab lg: am Handy würde es die Preisliste wieder nach unten schieben.
              <picture> mit media-Quelle, damit das Handy die Datei gar nicht erst lädt. */}
          <div className="hidden lg:block relative">
            <picture>
              <source media="(min-width: 1024px)" srcSet={srcSet("werkstatt")} sizes="(min-width: 1280px) 560px, 42vw" />
              <img src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" width={IMG_W} height={IMG_H}
                alt="Andreas Rettenegger repariert einen geöffneten Laptop in der Werkstatt in Reichraming" fetchPriority="high"
                className="block w-full aspect-[1280/714] object-cover rounded-[28px] shadow-[0_40px_80px_-48px_rgba(17,18,22,.55)]" />
            </picture>
            {quick.length > 0 && (
              // Schmale Preisleiste unter dem Foto: überlappt nur den unteren Rand (Werkbank), nicht das Motiv
              <div className="relative -mt-9 mx-6 bg-white border border-black/[.08] rounded-[18px] shadow-[0_24px_50px_-28px_rgba(17,18,22,.45)]">
                <ul className="grid grid-cols-3 divide-x divide-black/[.07]" aria-label="Preise auf einen Blick">
                  {quick.map((q) => (
                    <li key={q.label} className="px-4 py-3.5 text-center">
                      <span className="block text-[13px] text-slate-600 leading-tight">{q.label}</span>
                      <span className="block mt-1 font-display font-semibold text-lg text-[#ab0310] whitespace-nowrap tabular-nums">{q.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <a href="#preise" className="mt-3 flex justify-end items-center gap-1.5 py-2 mr-6 text-[15px] font-semibold text-[#ab0310] hover:text-[#86020c] no-underline">
              Alle Leistungen &amp; Preise <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Leistungen & Preise */}
      {services.length > 0 && (
        <section id="preise" className="scroll-mt-32 pt-10 pb-16 sm:pt-12 sm:pb-20 bg-white" aria-labelledby="sv-prices">
          <div className={WRAP}>
            <h2 id="sv-prices" className={H2}>PC-Reparatur: Leistungen &amp; Preise</h2>
            <p className={LEAD}>Feste Preise für die häufigsten Arbeiten – wählen Sie Ihr Anliegen oder sehen Sie die ganze Liste. Ersatzteile kommen dazu, Sie erfahren den Preis vorher.</p>
            <nav aria-label="Direkt zu Ihrem Anliegen" className="mt-6 flex gap-2 overflow-x-auto sm:flex-wrap -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 [scrollbar-width:none]">
              {PROBLEMS.map((p) => (
                <a key={p.title} href={`#${slugId(p.group)}`} className="shrink-0 inline-flex items-center gap-2 min-h-11 px-4 rounded-full bg-slate-50 border border-black/[.08] text-[15px] text-[#111216] no-underline whitespace-nowrap transition-colors hover:border-[#ab0310]/40 hover:text-[#ab0310]">
                  <p.icon className="w-4 h-4 text-[#ab0310]" strokeWidth={1.9} aria-hidden="true" /> {p.short}
                </a>
              ))}
            </nav>
            <ServiceList options={services} showCta={false} />
          </div>
        </section>
      )}

      {/* Drei Wege: Werkstatt-Aufrüstung, vor Ort, Fernwartung – mit Foto und Preis aus der Liste */}
      <section className="py-16 sm:py-20 bg-slate-50" aria-labelledby="sv-ways">
        <div className={WRAP}>
          <h2 id="sv-ways" className={H2}>So helfen wir – in der Werkstatt, bei Ihnen oder aus der Ferne</h2>
          <div className="grid md:grid-cols-3 gap-6 mt-10">
            {ways.map((w) => (
              <a key={w.title} href={`#${slugId(w.group)}`} className="reveal-up group flex flex-col bg-white border border-black/[.08] rounded-[22px] overflow-hidden no-underline transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-36px_rgba(17,18,22,.5)]">
                <div className="aspect-[1280/714] overflow-hidden bg-slate-100">
                  <Photo name={w.img} alt={w.alt} sizes="(min-width: 768px) 33vw, 100vw" className="transition-transform duration-500 group-hover:scale-[1.03]" />
                </div>
                <div className="flex-1 flex flex-col p-6">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display font-semibold text-xl text-[#111216]">{w.title}</h3>
                    {w.price && <span className="font-display font-semibold text-[#ab0310] whitespace-nowrap tabular-nums">{w.price}</span>}
                  </div>
                  <p className="text-slate-600 mt-2 leading-relaxed flex-1">{w.text}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#ab0310]">Leistungen ansehen <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Persönlicher Ansprechpartner + Erklärtext (SEO) */}
      <section className="py-16 sm:py-20" aria-labelledby="sv-about">
        <div className={`${WRAP} grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-16 items-center`}>
          <figure className="reveal-up relative">
            <div className="aspect-[1280/714] rounded-[28px] overflow-hidden bg-slate-100">
              <Photo name="ansprechpartner" alt="Andreas Rettenegger, Inhaber von IT-MARKET, in der Werkstatt" sizes="(min-width: 1024px) 45vw, 100vw" />
            </div>
            <figcaption className="absolute left-4 bottom-4 sm:left-6 sm:bottom-6 bg-white/95 backdrop-blur rounded-2xl px-4 py-3 shadow-[0_20px_40px_-24px_rgba(17,18,22,.5)]">
              <span className="block font-display font-semibold text-[#111216]">Andreas Rettenegger</span>
              <span className="block text-sm text-slate-600">Ihr Ansprechpartner für PC &amp; IT</span>
            </figcaption>
          </figure>
          <div>
            <p className="text-sm font-semibold tracking-wide uppercase text-[#ab0310]">Ihr persönlicher Ansprechpartner</p>
            <h2 id="sv-about" className={`${H2} mt-2`}>Computer-Reparatur ohne Hotline-Warteschleife</h2>
            <div className="text-slate-600 text-lg leading-relaxed space-y-4 max-w-[62ch] mt-5">
              <p>
                Ob der Laptop nicht mehr startet, Windows ständig abstürzt oder der alte PC einfach zu langsam geworden ist:
                Bei uns sprechen Sie direkt mit den Leuten, die Ihr Gerät auch reparieren. Wir finden den Fehler, sagen Ihnen
                vorab, was die Reparatur kostet, und legen erst nach Ihrem OK los.
              </p>
              <p>
                Neben der klassischen PC- und Laptop-Reparatur übernehmen wir das Aufrüsten mit SSD und Arbeitsspeicher,
                die Neuinstallation von Windows, Virenentfernung, Datenrettung bei gelöschten oder formatierten Datenträgern
                sowie die Einrichtung von E-Mail und Microsoft 365 – für Privatkunden ebenso wie für kleine Betriebe in Steyr
                und im Bezirk Steyr-Land.
              </p>
            </div>
            <a href={PHONE_HREF} className="mt-7 inline-flex items-center justify-center gap-2 min-h-12 px-6 rounded-full border border-black/15 hover:border-[#ab0310]/40 text-[#111216] font-semibold no-underline">
              <Phone className="w-4 h-4 text-[#ab0310]" aria-hidden="true" /> {PHONE}
            </a>
          </div>
        </div>
      </section>

      {/* Ablauf */}
      <section className="py-16 sm:py-20 bg-slate-50" aria-labelledby="sv-steps">
        <div className={WRAP}>
          <h2 id="sv-steps" className={H2}>So einfach geht’s</h2>
          <ol className="grid md:grid-cols-3 gap-6 mt-10">
            {STEPS.map((st, i) => (
              <li key={st.title} className="reveal-up relative bg-white border border-black/[.08] rounded-[20px] p-6">
                <span className="absolute -top-3 left-6 px-2.5 h-6 grid place-items-center rounded-full bg-[#ab0310] text-white text-sm font-semibold">{i + 1}</span>
                <st.icon className="w-6 h-6 text-[#ab0310] mt-2" strokeWidth={1.8} aria-hidden="true" />
                <h3 className="font-display font-semibold text-xl text-[#111216] mt-3">{st.title}</h3>
                <p className="text-slate-600 mt-2 leading-relaxed">{st.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Einzugsgebiet */}
      <section className="py-16 sm:py-20" aria-labelledby="sv-area">
        <div className={`${WRAP} grid lg:grid-cols-[1fr_1.2fr] gap-10 items-start`}>
          <div>
            <h2 id="sv-area" className={H2}>Computer-Service vor Ort in Steyr und Steyr-Land</h2>
            <p className={LEAD}>
              Wir sitzen in Reichraming und kommen zu Ihnen nach Hause oder in den Betrieb – im ganzen Bezirk Steyr-Land und in Steyr.
              {onsite ? ` Die Vor-Ort-Pauschale beträgt ${euro(onsite.price)}.` : ""}
            </p>
          </div>
          <ul className="flex flex-wrap gap-2.5" aria-label="Orte im Einzugsgebiet">
            {PLACES.map((pl) => (
              <li key={pl} className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-full bg-slate-50 border border-black/[.08] text-[15px] text-[#111216]">
                <MapPin className="w-4 h-4 text-[#ab0310]" aria-hidden="true" /> {pl}
              </li>
            ))}
            <li className="inline-flex items-center px-3.5 h-10 rounded-full text-[15px] text-slate-600">und Umgebung</li>
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 sm:py-20 bg-slate-50" aria-labelledby="sv-faq">
        <div className={`${WRAP} grid lg:grid-cols-[1fr_1.7fr] gap-8 lg:gap-16`}>
          <div>
            <h2 id="sv-faq" className={H2}>Häufige Fragen zur PC-Reparatur</h2>
            <p className={LEAD}>Ihre Frage ist nicht dabei? Rufen Sie uns an – wir beraten Sie gern.</p>
          </div>
          <div>
            {faq.map(([q, a]) => (
              <details key={q} className="group border-b border-black/10">
                <summary className="flex items-center justify-between gap-4 py-5 cursor-pointer list-none font-semibold text-[17px] text-[#111216] [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="grid place-items-center w-8 h-8 rounded-full bg-slate-100 text-slate-600 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="text-slate-600 leading-relaxed pb-5 max-w-[65ch]">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Abschluss-CTA */}
      <section className="py-16 sm:py-24">
        <div className={WRAP}>
          <div className="reveal-up glow-dark relative overflow-hidden text-white rounded-[28px] p-8 sm:p-12 grid lg:grid-cols-[1.3fr_1fr] gap-8 items-center">
            <div>
              <h2 className="font-display font-semibold text-3xl sm:text-4xl leading-tight">PC macht Probleme? Wir helfen.</h2>
              <p className="text-[#d4d5dc] text-lg mt-3 max-w-[52ch]">Beschreiben Sie kurz, worum es geht – wir melden uns meist innerhalb eines Werktags.</p>
              <ul className="mt-5 grid gap-2 text-[#e6e7ec]">
                {["Feste Preise, vorab bekannt", "Vor Ort oder per Fernwartung", "Persönlicher Ansprechpartner"].map((t) => (
                  <li key={t} className="flex items-center gap-2"><Check className="w-4 h-4 text-[#ff8a95]" aria-hidden="true" /> {t}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
              <a href="/kontakt/?leistung=PC-Service" className="group/cta inline-flex items-center justify-center gap-2 min-h-14 px-7 rounded-full bg-[#ab0310] hover:bg-[#86020c] text-white text-lg font-semibold no-underline shadow-[0_12px_28px_-12px_rgba(171,3,16,.8)] transition-[background-color,translate] hover:-translate-y-0.5">
                Service anfragen <ArrowRight className="w-5 h-5 transition-transform group-hover/cta:translate-x-1" />
              </a>
              <a href={PHONE_HREF} className="inline-flex items-center justify-center gap-2 min-h-14 px-7 rounded-full glass-chip hover:bg-white/20 text-white text-lg font-semibold no-underline">
                <Phone className="w-5 h-5" /> {PHONE}
              </a>
              <p className="text-sm text-[#b8bac4] text-center lg:text-left flex items-center justify-center lg:justify-start gap-1.5"><ShieldCheck className="w-4 h-4" aria-hidden="true" /> Mo–Fr, 08:00–18:00 Uhr</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
