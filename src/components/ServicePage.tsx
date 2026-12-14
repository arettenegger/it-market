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

const PLACES = ["Reichraming", "Losenstein", "Ternberg", "Großraming", "Weyer", "Garsten", "Steyr", "Sierning", "Dietach", "Wolfern", "Bad Hall", "Kronstorf"];

const TRUST = [
  { icon: Laptop, title: "Alle Marken", text: "PCs und Laptops – egal, wo Sie sie gekauft haben." },
  { icon: Tag, title: "Feste Preise", text: "Sie sehen vorab, was eine Leistung kostet." },
  { icon: MapPin, title: "Vor Ort", text: "Bei Ihnen zu Hause oder im Betrieb im Bezirk Steyr-Land." },
  { icon: Headphones, title: "Fernwartung", text: "Kleine Probleme oft in Minuten per Fernzugriff gelöst." },
];

// Einstieg über das Problem: verlinkt auf den passenden Themenblock der Preisliste
const PROBLEMS = [
  { icon: PowerOff, title: "PC startet nicht oder zeigt Bluescreen", group: "Diagnose & Reparatur" },
  { icon: Gauge, title: "PC oder Laptop ist sehr langsam", group: "Installation & Aufrüstung" },
  { icon: Bug, title: "Viren, Werbefenster, seltsames Verhalten", group: "Diagnose & Reparatur" },
  { icon: HardDrive, title: "Daten weg oder Festplatte defekt", group: "Daten & Sicherheit" },
  { icon: MailWarning, title: "E-Mail geht nicht oder Umzug nötig", group: "E-Mail & Microsoft 365" },
  { icon: MonitorSmartphone, title: "Neuen PC einrichten, Daten übertragen", group: "Installation & Aufrüstung" },
];

const STEPS = [
  { icon: MessageSquare, title: "Anfragen", text: "Rufen Sie an oder schreiben Sie kurz, worum es geht. Wir melden uns meist innerhalb eines Werktags." },
  { icon: Search, title: "Diagnose & Preis", text: "Wir sehen uns das Gerät an – vor Ort, per Fernwartung oder bei uns – und sagen Ihnen, was es kostet." },
  { icon: Wrench, title: "Lösung & Übergabe", text: "Erst nach Ihrem OK legen wir los. Sie bekommen Ihr Gerät einsatzbereit zurück." },
];

const euro = (n: number) => (Number.isInteger(n) ? `${n} €` : `${n.toFixed(2).replace(".", ",")} €`);
const find = (list: ConfiguratorOption[], re: RegExp) => list.find((o) => re.test(o.name) && o.price > 0);

function buildFaq(services: ConfiguratorOption[]): [string, string][] {
  const diag = find(services, /diagnose/i);
  const onsite = find(services, /vor-ort|vor ort|anfahrt/i);
  const remote = find(services, /fernwartung/i);
  const rescue = find(services, /datenrettung/i);
  const faq: [string, string][] = [
    ["Reparieren Sie auch Geräte, die nicht bei Ihnen gekauft wurden?", "Ja. Wir helfen bei PCs und Laptops aller Marken – egal, wo Sie sie gekauft haben."],
  ];
  if (diag) faq.push([`Was kostet eine Fehlerdiagnose?`, `Die Fehlerdiagnose kostet ${euro(diag.price)}.${diag.spec ? " " + diag.spec : ""}`]);
  faq.push(["Kommen Sie auch zu mir nach Hause oder in den Betrieb?", `Ja, im Bezirk Steyr-Land und in Steyr.${onsite ? ` Dafür verrechnen wir die Vor-Ort-Pauschale von ${euro(onsite.price)}${onsite.spec ? ` (${onsite.spec.replace(/\.$/, "")})` : ""}.` : ""}`]);
  if (remote) faq.push(["Geht es auch ohne Termin vor Ort?", `Viele Probleme lösen wir per Fernwartung – Sie brauchen nur eine Internetverbindung. Fernwartung kostet ${euro(remote.price)} pro Stunde${/15-?Min/i.test(remote.spec || "") ? ", abgerechnet im 15-Minuten-Takt" : ""}.`]);
  faq.push(["Was passiert, wenn sich eine Reparatur nicht lohnt?", "Dann sagen wir es Ihnen ehrlich, bevor Kosten für die Reparatur entstehen – und zeigen Alternativen, etwa Aufrüsten oder ein passendes neues Gerät."]);
  if (rescue) faq.push(["Können Sie meine Daten retten?", `Häufig ja: Bei gelöschten oder formatierten Datenträgern versuchen wir es per Software (${euro(rescue.price)}). Bei mechanischen Schäden vermitteln wir an ein Speziallabor.`]);
  faq.push(["Welche Teile verrechnen Sie extra?", "Ersatzteile wie SSD, Arbeitsspeicher oder Netzteil kommen zum Preis der Leistung dazu. Sie erfahren den Preis vorher."]);
  return faq;
}

function jsonLd(services: ConfiguratorOption[], faq: [string, string][]) {
  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE}/pc-service/#service`,
    name: "PC-Reparatur & IT-Service",
    serviceType: "Computerreparatur und IT-Service",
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
    onsite && { label: "Vor-Ort-Pauschale", value: euro(onsite.price) },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(services, faq) }} />

      {/* Hero */}
      <section className="bg-slate-50 border-b border-black/5">
        <div className={`${WRAP} pt-8 pb-12 sm:pb-16 grid lg:grid-cols-[1.35fr_1fr] gap-10 items-center`}>
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1 text-sm text-slate-500 mb-8">
              <a href="/" onClick={(e) => { e.preventDefault(); onBackToHome(); }} className="py-2 hover:text-[#ab0310] cursor-pointer">Start</a>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
              <span className="text-slate-800 font-medium">PC-Service</span>
            </nav>
            <h1 className="font-display font-semibold text-4xl sm:text-5xl text-[#111216] leading-[1.1]">
              PC-Reparatur &amp; IT-Service im Bezirk Steyr-Land
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-[58ch] mt-5">
              Wir reparieren, rüsten auf und richten ein – für PCs und Laptops aller Marken. Persönlich aus Reichraming,
              vor Ort bei Ihnen oder per Fernwartung. Mit festen Preisen statt Überraschungen.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <a href="/kontakt/?leistung=PC-Service" className="group/cta inline-flex items-center justify-center gap-2 min-h-12 px-7 rounded-full bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold no-underline shadow-[0_12px_28px_-12px_rgba(171,3,16,.8)] transition-[background-color,translate] hover:-translate-y-0.5">
                Service anfragen <ArrowRight className="w-4 h-4 transition-transform group-hover/cta:translate-x-1" />
              </a>
              <a href={PHONE_HREF} className="inline-flex items-center justify-center gap-2 min-h-12 px-6 rounded-full border border-black/15 hover:border-[#ab0310]/40 text-[#111216] font-semibold no-underline">
                <Phone className="w-4 h-4 text-[#ab0310]" /> {PHONE}
              </a>
            </div>
          </div>
          {quick.length > 0 && (
            <div className="bg-white border border-black/[.08] rounded-[24px] p-6 sm:p-7 shadow-[0_30px_60px_-40px_rgba(17,18,22,.35)]">
              <p className="font-display font-semibold text-lg text-[#111216]">Preise auf einen Blick</p>
              <ul className="mt-3">
                {quick.map((q) => (
                  <li key={q.label} className="flex items-baseline justify-between gap-4 py-3 border-b border-black/[.06] last:border-b-0">
                    <span className="text-slate-700">{q.label}</span>
                    <span className="font-display font-semibold text-[#ab0310] whitespace-nowrap tabular-nums">{q.value}</span>
                  </li>
                ))}
              </ul>
              <a href="#preise" className="mt-3 inline-flex items-center gap-1.5 py-2 text-[15px] font-semibold text-[#ab0310] hover:text-[#86020c] no-underline">
                Alle Leistungen &amp; Preise <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Vertrauenspunkte */}
      <section aria-label="Darauf können Sie sich verlassen" className="border-b border-black/5">
        <ul className={`${WRAP} grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6 py-10`}>
          {TRUST.map((t) => (
            <li key={t.title} className="flex items-start gap-3.5">
              <span className="grid place-items-center w-11 h-11 rounded-xl bg-[#fdf0f1] text-[#ab0310] shrink-0"><t.icon className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" /></span>
              <span>
                <span className="block font-display font-semibold text-[17px] text-[#111216]">{t.title}</span>
                <span className="block text-[15px] text-slate-600 leading-relaxed">{t.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Einstieg über das Problem */}
      <section className="py-16 sm:py-20" aria-labelledby="sv-problems">
        <div className={WRAP}>
          <h2 id="sv-problems" className={H2}>Wobei können wir helfen?</h2>
          <p className={LEAD}>Wählen Sie Ihr Anliegen – Sie landen direkt bei den passenden Leistungen und Preisen.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
            {PROBLEMS.map((p) => (
              <a key={p.title} href={`#${slugId(p.group)}`} className="reveal-up group flex items-center gap-4 bg-white border border-black/[.08] rounded-[18px] p-5 no-underline transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-[#ab0310]/25 hover:shadow-[0_24px_50px_-32px_rgba(17,18,22,.45)]">
                <span className="grid place-items-center w-11 h-11 rounded-xl bg-slate-100 text-slate-700 shrink-0 transition-colors group-hover:bg-[#ab0310] group-hover:text-white"><p.icon className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" /></span>
                <span className="flex-1 font-semibold text-[#111216] leading-snug">{p.title}</span>
                <ArrowRight className="w-4 h-4 text-[#ab0310] shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Leistungen & Preise */}
      {services.length > 0 && (
        <section id="preise" className="scroll-mt-32 py-16 sm:py-20 bg-slate-50" aria-labelledby="sv-prices">
          <div className={WRAP}>
            <h2 id="sv-prices" className={H2}>Leistungen &amp; Preise</h2>
            <p className={LEAD}>Feste Preise für die häufigsten Arbeiten. Ersatzteile werden extra verrechnet, wo angegeben – Sie erfahren den Preis vorher.</p>
            <ServiceList options={services} showCta={false} />
          </div>
        </section>
      )}

      {/* Ablauf */}
      <section className="py-16 sm:py-20" aria-labelledby="sv-steps">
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
      <section className="py-16 sm:py-20 bg-slate-50" aria-labelledby="sv-area">
        <div className={`${WRAP} grid lg:grid-cols-[1fr_1.2fr] gap-10 items-start`}>
          <div>
            <h2 id="sv-area" className={H2}>Vor Ort im Bezirk Steyr-Land</h2>
            <p className={LEAD}>
              Wir sitzen in Reichraming und kommen zu Ihnen nach Hause oder in den Betrieb – im ganzen Bezirk Steyr-Land und in Steyr.
              {onsite ? ` Die Vor-Ort-Pauschale beträgt ${euro(onsite.price)}.` : ""}
            </p>
          </div>
          <ul className="flex flex-wrap gap-2.5" aria-label="Orte im Einzugsgebiet">
            {PLACES.map((pl) => (
              <li key={pl} className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-full bg-white border border-black/[.08] text-[15px] text-[#111216]">
                <MapPin className="w-4 h-4 text-[#ab0310]" aria-hidden="true" /> {pl}
              </li>
            ))}
            <li className="inline-flex items-center px-3.5 h-10 rounded-full text-[15px] text-slate-600">und Umgebung</li>
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 sm:py-20" aria-labelledby="sv-faq">
        <div className={`${WRAP} grid lg:grid-cols-[1fr_1.7fr] gap-8 lg:gap-16`}>
          <div>
            <h2 id="sv-faq" className={H2}>Häufige Fragen</h2>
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
      <section className="pb-16 sm:pb-24">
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
