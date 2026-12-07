import React from "react";
import { 
  ArrowLeft, 
  ShieldCheck, 
  Camera, 
  Cpu, 
  Wifi, 
  HardDrive, 
  PhoneCall, 
  Mail, 
  MapPin, 
  User, 
  Award, 
  CheckCircle2, 
  Headphones, 
  Wrench, 
  Users
} from "lucide-react";

interface AboutUsProps {
  onBackToHome: () => void;
  onOpenCallback?: () => void;
}

export default function AboutUsModal({ onBackToHome, onOpenCallback }: AboutUsProps) {
  return (
    <div className="bg-white text-[#111216] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-12">
        
        {/* Back Button */}
        <button
          onClick={onBackToHome}
          className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-[#ab0310] rounded-xl border border-black/[.08] transition-all flex items-center gap-2 text-xs font-bold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#C8102E]" />
          <span>Zurück zur Startseite</span>
        </button>

        {/* Hero Section */}
        <div className="relative glow-dark text-white rounded-[28px] p-8 sm:p-12 overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#C8102E]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-chip text-white/90 text-sm font-medium">
              <ShieldCheck className="w-4 h-4" />
              IT Service Rettenegger — Ihr Fachbetrieb aus Oberösterreich
            </div>
            
            <h1 className="text-3xl sm:text-5xl font-semibold text-white font-display leading-tight">
              Sicherheit, Netzwerktechnik & moderne IT-Lösungen
            </h1>
            
            <p className="text-sm sm:text-base text-[#d4d5dc] leading-relaxed">
              Seit vielen Jahren steht <strong className="text-white">IT Service Rettenegger</strong> für kompetente Beratung, maßgeschneiderte Videoüberwachungssysteme, Hochleistungs-Netzwerke und verlässliche EDV-Dienstleistungen. Wir bieten Privathaushalten, Gewerbebetrieben und öffentlichen Einrichtungen individuelle Sicherheits- und IT-Konzepte.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <div className="flex items-center gap-2 px-3.5 py-2 glass-chip rounded-full text-sm text-white/90 font-semibold">
                <MapPin className="w-4 h-4 text-[#C8102E]" />
                Reichraming, Oberösterreich
              </div>
              <div className="flex items-center gap-2 px-3.5 py-2 glass-chip rounded-full text-sm text-white/90 font-semibold">
                <Award className="w-4 h-4 text-[#ff8a95]" />
                Geprüfte Premium-Qualität
              </div>
              <div className="flex items-center gap-2 px-3.5 py-2 glass-chip rounded-full text-sm text-white/90 font-semibold">
                <Headphones className="w-4 h-4 text-[#ff8a95]" />
                Persönlicher Ansprechpartner
              </div>
            </div>
          </div>
        </div>

        {/* Company Specs & Ownership */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-50 border border-black/[.08] rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#f0edff] border border-transparent flex items-center justify-center text-[#C8102E]">
              <User className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#111216]">Inhaberin</h3>
            <p className="text-lg font-semibold text-[#111216]">Doris Rettenegger</p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Leitung & Kundenservice mit Fokus auf kundennahe Beratung und vertrauensvolle Projektabwicklung.
            </p>
          </div>

          <div className="bg-slate-50 border border-black/[.08] rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#f0edff] border border-transparent flex items-center justify-center text-[#5b3df5]">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#111216]">Standort</h3>
            <p className="text-lg font-semibold text-[#111216]">4462 Reichraming</p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Sulzbachstraße 2, Österreich. Regional verwurzelt, österreichweit für Sie im Einsatz.
            </p>
          </div>

          <div className="bg-slate-50 border border-black/[.08] rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#f0edff] border border-transparent flex items-center justify-center text-[#5b3df5]">
              <PhoneCall className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[#111216]">Direkter Kontakt</h3>
            <p className="text-sm font-bold text-slate-800">+43 (0) 7255 - 211 00</p>
            <p className="text-xs text-slate-500">support@it-market.at</p>
            <p className="text-xs text-slate-500">www.it-market.at</p>
          </div>
        </div>

        {/* Our Competencies / Services */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#111216] font-display">
              Unsere Kernkompetenzen
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Alles aus einer Hand — von der Planung über die Hard- und Softwareauswahl bis zur Betriebsbereitschaft.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* IP Kameras & Videoüberwachung */}
            <div className="bg-slate-50 border border-black/[.08] hover:border-black/[.08] transition-all rounded-2xl p-6 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#f0edff] border border-transparent flex items-center justify-center text-[#5b3df5]">
                <Camera className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#111216]">IP-Kameras & Videoüberwachung</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Moderne 4K UltraHD Netzwerkkameras mit farbiger Nachtsicht (ColorVu/DarkFighter), KI-Personen- und Fahrzeugerkennung.
              </p>
            </div>

            {/* Netzwerke & Hotspots */}
            <div className="bg-slate-50 border border-black/[.08] hover:border-black/[.08] transition-all rounded-2xl p-6 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#f0edff] border border-transparent flex items-center justify-center text-[#C8102E]">
                <Wifi className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#111216]">Netzwerk- & Hotspotlösungen</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Sichere WLAN-Gästenetze, professionelle Switches, Router und strukturiertes Gebäudenetzwerk für Betriebe & Gastronomie.
              </p>
            </div>

            {/* NAS & Server Speicher */}
            <div className="bg-slate-50 border border-black/[.08] hover:border-black/[.08] transition-all rounded-2xl p-6 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#f0edff] border border-transparent flex items-center justify-center text-[#5b3df5]">
                <HardDrive className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#111216]">NAS & Videoaufzeichnung</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Zuverlässige NVR-Rekorder & NAS-Speichersysteme für langzeitige Videosequenzen, Redundanz und dezentrale Datensicherung.
              </p>
            </div>

            {/* PC Hardware & IT Service */}
            <div className="bg-slate-50 border border-black/[.08] hover:border-black/[.08] transition-all rounded-2xl p-6 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#f0edff] border border-transparent flex items-center justify-center text-[#5b3df5]">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#111216]">PC-Hardware & IT Service</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Individuelle PC-Systemkonfiguration, EDV-Betreuung, System-Aufrüstung und schnelle Hilfe bei technischen Fragen.
              </p>
            </div>

          </div>
        </div>

        {/* Why Choose Us / Guarantees */}
        <div className="bg-slate-50 border border-black/[.08] rounded-3xl p-8 space-y-6">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#111216] font-display">
            Warum Kunden IT Service Rettenegger vertrauen
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700">
            <div className="flex items-start gap-3 bg-white p-4 rounded-xl border border-black/[.08]">
              <CheckCircle2 className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111216] block font-bold mb-0.5">Volle Herstellergarantie</strong>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Wir verbauen ausschließlich zertifizierte Markenhardware mit voller Herstellergarantie.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-white p-4 rounded-xl border border-black/[.08]">
              <CheckCircle2 className="w-5 h-5 text-[#5b3df5] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111216] block font-bold mb-0.5">DSGVO-konforme Lösungen</strong>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Wir achten bei Kamera- und Netzwerkinstallationen konsequent auf Datenschutzgesetze und Privatsphäre-Einstellungen.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-white p-4 rounded-xl border border-black/[.08]">
              <CheckCircle2 className="w-5 h-5 text-[#5b3df5] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111216] block font-bold mb-0.5">Unverbindliche Erstberatung</strong>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Wir analysieren Ihr Objekt oder Netzwerk kostenlos und erstellen maßgeschneiderte Lösungsvorschläge.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-white p-4 rounded-xl border border-black/[.08]">
              <CheckCircle2 className="w-5 h-5 text-[#5b3df5] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111216] block font-bold mb-0.5">Inhaberin-geführter Betrieb</strong>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Direkte Ansprechpartner ohne verwickelte Hotline-Schleifen — schneller, persönlicher Service.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Contact Section */}
        <div className="glow-dark rounded-[28px] p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-2xl font-semibold font-display">Haben Sie Fragen zu unseren Produkten oder Projekten?</h3>
            <p className="text-sm sm:text-base text-[#d4d5dc] max-w-xl">
              Rufen Sie uns direkt an oder fordern Sie einen kostenlosen Rückruf an. Wir beraten Sie gerne!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            {onOpenCallback && (
              <button
                onClick={onOpenCallback}
                className="px-5 min-h-12 bg-[#ab0310] hover:bg-[#86020c] text-white font-display font-semibold rounded-[10px] text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Rückruf anfordern</span>
              </button>
            )}
            <a
              href="mailto:support@it-market.at"
              className="px-5 min-h-12 glass-chip hover:bg-white/20 text-white font-display font-semibold rounded-[10px] text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" />
              <span>E-Mail senden</span>
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
