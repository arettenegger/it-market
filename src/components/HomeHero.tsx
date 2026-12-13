import React from "react";
import { ArrowRight, Check } from "lucide-react";
import { HERO_SCENE_SVG } from "./heroScene";

interface HomeHeroProps {
  homeH1?: string;
  onOpenCallback: () => void;
  scrollToSection?: (id: string) => void;
}

// Startseiten-Kopfbereich nach dem Redesign-Prototyp: dunkel mit Rot/Violett-Verlauf,
// Text links, Illustration "Montageplan" rechts in einer Glas-Vitrine.
export default function HomeHero({ homeH1, onOpenCallback, scrollToSection }: HomeHeroProps) {
  const title = homeH1 && homeH1.trim() ? homeH1.trim() : "Kameras, WLAN und Smart Home – geplant, montiert und betreut aus Reichraming.";
  return (
    <section id="hero" className="glow-dark text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-16 lg:pt-20 pb-10 sm:pb-14 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-10 lg:gap-14 items-center">
        <div>
          <h1 className="font-display font-semibold text-[30px] sm:text-5xl lg:text-[54px] leading-[1.1]">{title}</h1>
          <p className="text-[17px] sm:text-[19px] text-[#d4d5dc] leading-relaxed max-w-[52ch] mt-4 sm:mt-5 mb-6 sm:mb-7">
            Sie bekommen alles aus einer Hand: Beratung bei Ihnen vor Ort, passende Markenhardware, saubere Montage und einen Ansprechpartner, der auch nach dem Einbau erreichbar bleibt.
          </p>
          <div className="flex flex-wrap gap-3">
            <button onClick={onOpenCallback} className="w-full sm:w-auto justify-center bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold px-7 py-3.5 rounded-full shadow-lg shadow-[#ab0310]/30 inline-flex items-center gap-2 cursor-pointer transition-colors">
              Kostenlose Erstberatung <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => scrollToSection?.("konfigurator")} className="w-full sm:w-auto glass-chip hover:bg-white/20 text-white font-semibold px-7 py-3.5 rounded-full cursor-pointer transition-colors">
              Kamera-Berater starten
            </button>
          </div>
          <ul className="flex flex-wrap gap-2.5 mt-8 text-[15px] text-[#f1f1f4]">
            {["Aufzeichnung ohne Cloud-Abo", "Daten bleiben bei Ihnen", "Montage im Bezirk Steyr-Land"].map((t) => (
              <li key={t} className="glass-chip flex items-center gap-2 px-3.5 py-2 rounded-full">
                <Check className="w-4 h-4 text-[#ff8a95]" aria-hidden="true" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <div
          className="rounded-3xl p-3 bg-white/[.07] border border-white/15 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_30px_80px_rgba(0,0,0,.35)] [&_svg]:w-full [&_svg]:h-auto [&_svg]:block max-w-[600px] w-full mx-auto"
          dangerouslySetInnerHTML={{ __html: HERO_SCENE_SVG }}
        />
      </div>
    </section>
  );
}
