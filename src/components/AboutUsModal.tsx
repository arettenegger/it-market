import React from "react";
import { Camera, Wifi, HardDrive, Home, Radio, Monitor, ShieldCheck, Lock, MessageCircle, UserRound, Phone, Mail, MapPin, ChevronRight, ArrowRight, Youtube } from "lucide-react";

interface AboutUsProps {
  onBackToHome: () => void;
  onOpenCallback?: () => void;
}

const WRAP = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";
const H2 = "font-display font-semibold text-3xl sm:text-4xl text-[#111216] leading-tight";
const LEAD = "text-lg text-slate-600 leading-relaxed max-w-[62ch] mt-3";

const SERVICES = [
  { icon: Camera, title: "IP-Kameras", text: "Videoüberwachung für Haus, Hof und Betrieb – Aufzeichnung lokal, ohne Cloud-Abo.", href: "/kategorie/kameras/" },
  { icon: Wifi, title: "Netzwerk & WLAN", text: "Stabiles WLAN bis ins letzte Zimmer, PoE-Switches und Gateways.", href: "/kategorie/netzwerke/" },
  { icon: HardDrive, title: "NAS & eigene Cloud", text: "Backups, Fotos und Kamera-Aufzeichnung auf dem eigenen Speicher.", href: "/kategorie/nas/" },
  { icon: Home, title: "Smart Home", text: "Steckdosen, Licht, Türklingel und Wetterstation – nachrüstbar.", href: "/kategorie/smarthome/" },
  { icon: Radio, title: "Hotspot & Richtfunk", text: "Gäste-WLAN für Betriebe und Funkbrücken zwischen Gebäuden.", href: "/kategorie/hotspot/" },
  { icon: Monitor, title: "PC-Hardware", text: "Office- und Gaming-PCs, Aufrüstung und Hilfe bei PC-Problemen.", href: "/kategorie/pc-hardware/" },
];

const PRINCIPLES = [
  { icon: UserRound, title: "Ein Ansprechpartner", text: "Von der ersten Beratung bis zur Wartung sprechen Sie mit denselben Menschen – ohne Hotline-Schleife." },
  { icon: MessageCircle, title: "Kostenlose Erstberatung", text: "Wir schauen uns Ihr Vorhaben an und sagen ehrlich, was sinnvoll ist – und was nicht." },
  { icon: ShieldCheck, title: "Markenhardware mit Garantie", text: "Wir verbauen nur Geräte, die wir selbst einsetzen würden, mit voller Herstellergarantie." },
  { icon: Lock, title: "Ihre Daten bleiben bei Ihnen", text: "Wo es geht, speichern wir lokal statt in fremden Clouds – und achten bei Kameras auf den Datenschutz." },
];

export default function AboutUsModal({ onBackToHome, onOpenCallback }: AboutUsProps) {
  return (
    <div className="bg-white">
      {/* Kopf */}
      <section className="bg-slate-50 border-b border-black/5">
        <div className={`${WRAP} pt-8 pb-12 sm:pb-16 grid lg:grid-cols-[1.2fr_1fr] gap-10 items-end`}>
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1 text-sm text-slate-500 mb-8">
              <a href="/" onClick={(e) => { e.preventDefault(); onBackToHome(); }} className="py-2 hover:text-[#ab0310] cursor-pointer">Start</a>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
              <span className="text-slate-800 font-medium">Über uns</span>
            </nav>
            <h1 className="font-display font-semibold text-4xl sm:text-5xl text-[#111216] leading-tight">
              Ein Betrieb aus Reichraming – für Technik, die einfach funktioniert.
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed max-w-[60ch] mt-5">
              Hinter IT-MARKET steht IT-Service Rettenegger: Andreas und Doris Rettenegger. Wir planen, montieren und betreuen
              Videoüberwachung, Netzwerke, NAS und Smart Home – für Privathaushalte und kleine Betriebe im Bezirk Steyr-Land.
            </p>
          </div>
          <div className="glow-dark text-white rounded-[24px] p-7 sm:p-8">
            <p className="font-display font-semibold text-2xl">Andreas &amp; Doris Rettenegger</p>
            <p className="text-[#d4d5dc] mt-2 leading-relaxed">
              Persönliche Beratung statt Hotline. Auf YouTube zeigen wir unter „bewacht und vernetzt“, wie wir Kameras, WLAN und NAS einrichten.
            </p>
            <a href="https://www.youtube.com/@BewachtVernetzt" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 glass-chip hover:bg-white/20 rounded-full px-4 min-h-11 font-semibold">
              <Youtube className="w-4 h-4" /> Zum Kanal
            </a>
          </div>
        </div>
      </section>

      {/* Was wir machen */}
      <section className="py-16 sm:py-24" aria-labelledby="about-services">
        <div className={WRAP}>
          <h2 id="about-services" className={H2}>Was wir machen</h2>
          <p className={LEAD}>Alles aus einer Hand: Beratung, passende Hardware, saubere Montage und Hilfe, wenn später etwas nicht läuft.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
            {SERVICES.map((s) => (
              <a key={s.title} href={s.href} className="group flex flex-col gap-2.5 bg-white border border-black/[.08] rounded-[20px] p-6 no-underline hover:border-[#ab0310]/40 hover:-translate-y-0.5 transition-all">
                <span className="grid place-items-center w-[52px] h-[52px] rounded-[14px] bg-[#fdf0f1] text-[#ab0310]"><s.icon className="w-7 h-7" strokeWidth={1.6} /></span>
                <h3 className="font-display font-semibold text-xl text-[#111216] mt-1">{s.title}</h3>
                <p className="text-slate-600">{s.text}</p>
                <span className="mt-auto pt-2 inline-flex items-center gap-1.5 font-display font-medium text-[15px] text-[#ab0310]">Ansehen <ArrowRight className="w-4 h-4" /></span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* So arbeiten wir */}
      <section className="py-16 sm:py-24 bg-slate-50" aria-labelledby="about-principles">
        <div className={WRAP}>
          <h2 id="about-principles" className={H2}>So arbeiten wir</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10 mt-10">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="border-t-2 border-[#ab0310] pt-5">
                <p.icon className="w-6 h-6 text-[#ab0310]" aria-hidden="true" />
                <h3 className="font-display font-semibold text-xl text-[#111216] mt-3">{p.title}</h3>
                <p className="text-slate-600 mt-2">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Kontakt */}
      <section className="glow-dark text-white py-16 sm:py-24" aria-labelledby="about-contact">
        <div className={`${WRAP} grid lg:grid-cols-[1.2fr_1fr] gap-10 items-center`}>
          <div>
            <h2 id="about-contact" className="font-display font-semibold text-3xl sm:text-4xl leading-tight">Lernen wir uns kennen.</h2>
            <p className="text-lg text-[#d4d5dc] leading-relaxed max-w-[52ch] mt-3">
              Rufen Sie an oder lassen Sie sich zurückrufen – wir besprechen Ihr Vorhaben und kommen bei Bedarf vorbei.
            </p>
            <div className="flex flex-wrap gap-3 mt-7">
              {onOpenCallback && (
                <button onClick={onOpenCallback} className="bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold px-7 min-h-12 rounded-full inline-flex items-center gap-2 cursor-pointer">
                  Rückruf anfordern <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <a href="tel:+43725521100" className="glass-chip hover:bg-white/20 text-white font-semibold px-7 min-h-12 rounded-full inline-flex items-center gap-2">
                <Phone className="w-4 h-4" /> +43 7255 211 00
              </a>
            </div>
          </div>
          <ul className="grid gap-4 text-[#e6e7ec]">
            <li className="flex items-start gap-3"><MapPin className="w-5 h-5 text-[#ff8a95] shrink-0 mt-0.5" aria-hidden="true" /> IT-Service Rettenegger, Sulzbachstraße 2, 4462 Reichraming</li>
            <li className="flex items-start gap-3"><Phone className="w-5 h-5 text-[#ff8a95] shrink-0 mt-0.5" aria-hidden="true" /> <a href="tel:+43725521100" className="hover:text-white">+43 7255 211 00</a> · Mo–Fr, 08:00–18:00 Uhr</li>
            <li className="flex items-start gap-3"><Mail className="w-5 h-5 text-[#ff8a95] shrink-0 mt-0.5" aria-hidden="true" /> <a href="mailto:support@it-market.at" className="hover:text-white">support@it-market.at</a></li>
          </ul>
        </div>
      </section>
    </div>
  );
}
