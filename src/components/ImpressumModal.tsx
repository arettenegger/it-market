import React from "react";
import { ArrowLeft, Shield, Mail, Phone, MapPin, Building, FileText, CheckCircle } from "lucide-react";

interface ImpressumProps {
  onBackToHome: () => void;
}

export default function ImpressumModal({ onBackToHome }: ImpressumProps) {
  return (
    <div className="bg-white text-[#111216] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Back Button */}
        <button
          onClick={onBackToHome}
          className="mb-8 px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-[#ab0310] rounded-xl border border-black/[.08] transition-all flex items-center gap-2 text-xs font-bold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#C8102E]" />
          <span>Zurück zur Startseite</span>
        </button>

        {/* Impressum Card */}
        <div className="bg-slate-50 border border-black/[.08] rounded-3xl p-6 sm:p-10 space-y-8">
          
          {/* Header */}
          <div className="border-b border-black/[.08] pb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C8102E]/10 border border-[#C8102E]/20 text-[#C8102E] text-xs font-bold mb-3">
              <Shield className="w-3.5 h-3.5" />
              Rechtliche Anbieterkennzeichnung
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#111216] font-display">
              Impressum
            </h1>
            <p className="text-xs text-slate-500 mt-2">
              Angaben gemäß § 5 ECG / § 14 UGB / § 25 MedienG (Österreich)
            </p>
          </div>

          {/* Main Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            
            {/* Firmenangaben */}
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Building className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-slate-500 mb-1">Medieninhaber & Betreiber</h3>
                  <p className="text-base font-semibold text-[#111216]">IT Service Rettenegger</p>
                  <p className="text-xs text-slate-500 mt-0.5">Inhaber: Doris Rettenegger</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-slate-500 mb-1">Anschrift</h3>
                  <p className="text-slate-800">Sulzbachstraße 2</p>
                  <p className="text-slate-800">4462 Reichraming</p>
                  <p className="text-slate-500 text-xs mt-0.5">Österreich / Oberösterreich</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-slate-500 mb-1">Firmendaten</h3>
                  <p className="text-slate-700 text-xs"><strong className="text-slate-800">Firmenbuchgericht:</strong> BH Steyr-Land</p>
                </div>
              </div>
            </div>

            {/* Kontakt & Gewerbe */}
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-slate-500 mb-1">Kontakt</h3>
                  <p className="text-slate-800 text-xs"><strong className="text-slate-500">Telefon:</strong> +43 (0) 7255 - 211 00</p>
                  <p className="text-slate-800 text-xs"><strong className="text-slate-500">E-Mail:</strong> doris@it-market.at</p>
                  <p className="text-slate-800 text-xs"><strong className="text-slate-500">Web:</strong> www.it-market.at</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-slate-500 mb-1">Gewerberechtliche Vorschriften</h3>
                  <p className="text-slate-700 text-xs"><strong className="text-slate-800">Gewerbewortlaut:</strong> Dienstleistungen in der automatischen Datenverarbeitung und Informationstechnik</p>
                  <p className="text-slate-700 text-xs mt-1"><strong className="text-slate-800">Aufsichtsbehörde:</strong> Bezirkshauptmannschaft Steyr</p>
                  <p className="text-slate-700 text-xs"><strong className="text-slate-800">Kammermitgliedschaft:</strong> Wirtschaftskammer OÖ (WKO)</p>
                  <p className="text-slate-700 text-xs"><strong className="text-slate-800">Anwendbare Rechtsvorschriften:</strong> Gewerbeordnung (GewO) unter <a href="https://www.ris.bka.gv.at" target="_blank" rel="noopener noreferrer" className="text-[#5b3df5] underline hover:text-[#5b3df5]">www.ris.bka.gv.at</a></p>
                </div>
              </div>
            </div>

          </div>

          {/* EU Streitschlichtung & Haftung */}
          <div className="border-t border-black/[.08] pt-6 space-y-4 text-xs text-slate-500 leading-relaxed">
            <div>
              <h4 className="font-bold text-slate-800 mb-1">Online-Streitbeilegung (OS)</h4>
              <p>
                Verbraucher haben die Möglichkeit, Beschwerden an die Online-Streitbeilegungsplattform der EU zu richten:{" "}
                <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="text-[#5b3df5] underline hover:text-[#5b3df5]">
                  https://ec.europa.eu/consumers/odr
                </a>. Sie können allfällige Beschwerde auch an die oben angeführte E-Mail-Adresse richten.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-800 mb-1">Haftung für Inhalte dieser Website</h4>
              <p>
                Wir entwickeln die Inhalte dieser Webseite ständig weiter und bemühen uns korrekte und aktuelle Informationen bereitzustellen. Leider können wir keine Haftung für die Korrektheit aller Inhalte auf dieser Webpräsenz übernehmen, speziell für jene die seitens Dritter bereitgestellt werden.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-slate-800 mb-1">Urheberrechtshinweis</h4>
              <p>
                Alle Inhalte dieser Webseite (Bilder, Fotos, Texte, Videos) unterliegen dem Urheberrecht. Falls notwendig, werden wir die unerlaubte Nutzung von Teilen der Inhalte unserer Seite rechtlich verfolgen.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
