import React, { useEffect, useMemo, useState } from "react";
import { VideoBackground } from "./VideoBackground";
import ProductDescription, { descriptionToPlain, descriptionHasHtml } from "./ProductDescription";
import { Category, Product, ConfiguratorData, getSpecLabels, formatPrice } from "../types";
import { CATEGORIES } from "../data";
import { productSlug } from "../lib/slug";
import { 
  ArrowLeft, Cpu, Shield, Server, RotateCw, Eye, CheckCircle2, 
  Sparkles, Wrench, Headphones, Award, ShoppingBag, Heart,
  Info, Check, ArrowRight, PhoneCall, Layers, Zap, Wifi, ChevronRight, X
} from "lucide-react";
import PcConfigurator from "./PcConfigurator";
import NetworkSections from "./NetworkSections";
import WirelessSections from "./WirelessSections";
import CameraSvg from "./CameraSvg";

interface CategoryPageProps {
  categoryId: string; // e.g. "pc-hardware", "netzwerke", "hotspot", "nas", "kameras", "smarthome"
  category?: Category; // Live-Kategorie aus dem Admin (hat Vorrang vor statischen Daten)
  products: Product[];
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onBackToHome: () => void;
  onOpenCallback: (prefilledMsg?: string) => void;
  onSelectCategory: (catName: string) => void;
  onOpenProduct: (product: Product) => void;
  configuratorData?: ConfiguratorData;
}

// Positionen der Produkte auf der Bühne (1, 2 oder 3 Produkte).
const HERO_POS: { img: string; tag: string }[][] = [
  [{ img: "left-[18%] bottom-[16%] w-[64%] z-[1]", tag: "left-1/2" }],
  [
    { img: "left-[-2%] bottom-[14%] w-[54%] z-[1]", tag: "left-[26%]" },
    { img: "right-[-2%] bottom-[24%] w-[54%] z-[2]", tag: "left-[74%]" },
  ],
  [
    { img: "left-[-8%] bottom-[13%] w-[46%] z-[1]", tag: "left-[18%]" },
    { img: "left-[24%] bottom-[34%] w-[56%] z-[2]", tag: "left-1/2" },
    { img: "right-[-6%] bottom-[12%] w-[42%] z-[3]", tag: "left-[82%]" },
  ],
];
// Kurzname fürs Preis-Schild: die ersten zwei Wörter des Produktnamens.
const shortName = (name: string) => (name || "").replace(/\s*[|–-].*$/, "").split(/\s+/).slice(0, 2).join(" ");

export default function CategoryPage({
  categoryId,
  category,
  products,
  wishlist,
  onToggleWishlist,
  onAddToCart,
  onBackToHome,
  onOpenCallback,
  onSelectCategory,
  onOpenProduct,
  configuratorData
}: CategoryPageProps) {
  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);
  const [videoError, setVideoError] = useState(false);
  const [brandFilter, setBrandFilter] = useState("Alle");
  const [sortBy, setSortBy] = useState<"empfohlen" | "preis-auf" | "preis-ab">("empfohlen");
  useEffect(() => { setBrandFilter("Alle"); setSortBy("empfohlen"); }, [categoryId]);

  // Live-Kategorie (Admin) hat Vorrang, sonst statische Fallback-Daten.
  const categoryInfo = category || CATEGORIES.find(c => c.id === categoryId) || CATEGORIES[0];
  const categoryName = categoryInfo.name;

  // Filter products for this category
  const filteredProducts = products.filter(p => {
    if (!p || !p.category) return false;
    const pCatNorm = p.category.toLowerCase().replace(/[\s_-]+/g, "");
    if (categoryId === "nvr") return pCatNorm.includes("nvr") || pCatNorm.includes("rekorder") || pCatNorm.includes("recorder");
    if (categoryId === "pc-hardware") return pCatNorm.includes("hardware") || pCatNorm.includes("pc");
    if (categoryId === "netzwerke") return (pCatNorm.includes("netzwerk") || pCatNorm.includes("heimnetzwerk")) && !pCatNorm.includes("nvr") && !pCatNorm.includes("rekorder");
    if (categoryId === "hotspot") return pCatNorm.includes("hotspot");
    if (categoryId === "nas") return pCatNorm.includes("nas");
    if (categoryId === "kameras") return pCatNorm.includes("kamera") || pCatNorm.includes("ip");
    if (categoryId === "smarthome" || categoryId === "smart-home") return pCatNorm.includes("smarthome") || pCatNorm.includes("smart");
    return pCatNorm.includes(categoryName.toLowerCase().replace(/[\s_-]+/g, ""));
  });

  // Bis zu drei Produkte mit echtem Foto für die Bühne im Kopfbereich (Bestseller zuerst).
  const heroProducts = [...filteredProducts]
    .filter((p) => !!p.image && (p.image.startsWith("http") || p.image.startsWith("data:")))
    .sort((a, b) => Number(!!b.isBestseller) - Number(!!a.isBestseller))
    .slice(0, 3);
  const brandOf = (p: Product) => (p.name || "").trim().split(/\s+/)[0] || "";
  const brands = useMemo(() => {
    const set = Array.from(new Set(filteredProducts.map(brandOf).filter(Boolean)));
    return ["Alle", ...set.sort((a, b) => a.localeCompare(b, "de"))];
  }, [filteredProducts]);
  const shownProducts = useMemo(() => {
    const list = brandFilter === "Alle" ? filteredProducts : filteredProducts.filter((p) => brandOf(p) === brandFilter);
    if (sortBy === "preis-auf") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "preis-ab") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [filteredProducts, brandFilter, sortBy]);

  const getSvgType = (imageName: string): "bullet" | "dome" | "ptz" | "set" | "smarthome" | "nas" | "netzwerk" => {
    if (!imageName) return "bullet";
    if (imageName.includes("bullet")) return "bullet";
    if (imageName.includes("dome")) return "dome";
    if (imageName.includes("ptz")) return "ptz";
    if (imageName.includes("set")) return "set";
    if (imageName.includes("smarthome")) return "smarthome";
    if (imageName.includes("nas")) return "nas";
    if (imageName.includes("netzwerk")) return "netzwerk";
    return "bullet";
  };

  // Custom Dienstleistung & Service Highlights for each category
  const getCategoryServices = () => {
    switch (categoryId) {
      case "pc-hardware":
        return {
          title: "Profi PC-Hardware, Server & Workstations nach Maß",
          subtitle: "Vom Einzelkomponenten-Kauf bis zum fertig konfigurierten High-End Server. Wir testen jedes System vor der Auslieferung 24 Stunden unter Volllast.",
          features: [
            {
              title: "Komponenten-Prüfung & Kompatibilität",
              desc: "Wir stimmen Mainboard, CPU, RAM und Kühlung präzise ab. Keine Engpässe, 100% stabile Systemleistung.",
              icon: Cpu
            },
            {
              title: "24h Belastungstest & Burn-In",
              desc: "Jedes assemblierte PC- und Server-System durchläuft vor Auslieferung Stresstests für Speicher und Prozessor.",
              icon: Wrench
            },
            {
              title: "Vor-Ort-Garantie & Support",
              desc: "Schneller Ersatzteilservice, Express-Montage und direkte Ansprechpartner bei technischen Fragen.",
              icon: Shield
            }
          ]
        };
      case "netzwerke":
        return {
          title: "Sichere & skalierbare Netzwerkinfrastruktur",
          subtitle: "High-Performance PoE-Switches, Wi-Fi 6 Mesh Access Points und Enterprise-Router für Unternehmen und Privathaushalte.",
          features: [
            {
              title: "Ausfallsichere Switch- & Router-Logik",
              desc: "Managed PoE+ Switches mit hohem Leistungsbudget für Kameras, Access Points und IP-Telefone.",
              icon: Layers
            },
            {
              title: "Garantierte Bandbreite & Latenz",
              desc: "Optimierte Traffic-Priorisierung für Videoüberwachung und rechenintensive Serverzugriffe.",
              icon: Zap
            },
            {
              title: "Netzwerkplanung & Einrichtung",
              desc: "Auf Wunsch vorkonfiguriert: Auspacken, Anschließen, Fertig – ohne langwierige Softwareinstallation.",
              icon: CheckCircle2
            }
          ]
        };
      case "hotspot":
        return {
          title: "Hotspot, Outdoor-WLAN & Richtfunklösungen",
          subtitle: "WLAN für Gastronomie & Hotels, großflächige Funkabdeckung für Freizeitparks, Lagerhallen und öffentliche Plätze sowie Richtfunk zur Standortvernetzung.",
          features: [
            {
              title: "Rechtssichere Gästeanmeldung",
              desc: "Integrierte Captive Portals mit Störerhaftungs-Schutz und konfigurierbaren Nutzungsbedingungen.",
              icon: Wifi
            },
            {
              title: "Voucher- & Ticket-Druck",
              desc: "Erstellen Sie zeitlich begrenzte Zugangscodes für Ihre Kunden per Knopfdruck.",
              icon: RotateCw
            },
            {
              title: "Bandbreiten-Drosselung pro Gast",
              desc: "Verhindern Sie Netzüberlastungen durch automatische Zuweisung von Höchstgeschwindigkeiten pro Nutzer.",
              icon: Shield
            }
          ]
        };
      case "nas":
        return {
          title: "NAS-Systeme & Zentrale Cloud-Speicher",
          subtitle: "Schützen Sie Ihre Daten und Kameraaufzeichnungen auf vorinstallierten, verschlüsselten Netzwerkspeichern.",
          features: [
            {
              title: "RAID-Spiegelung für Ausfallsicherheit",
              desc: "Automatische Spiegelung aller Dateien. Fällt eine Festplatte aus, bleiben Ihre Daten zu 100% geschützt.",
              icon: Server
            },
            {
              title: "Direkter Kamera-Speicher ohne Cloud",
              desc: "Speichern Sie Videostreams lokal ohne monatliche Folgekosten und ohne Fremdzugriff.",
              icon: Shield
            },
            {
              title: "Vorkonfigurierte Einbau-Festplatten",
              desc: "Inklusive Seagate IronWolf / WD Red Enterprise Festplatten mit erweiterter Laufzeitgarantie.",
              icon: CheckCircle2
            }
          ]
        };
      case "nvr":
        return {
          title: "Netzwerkrekorder (NVR) für lückenlose Aufzeichnung",
          subtitle: "Zentrale Aufzeichnung und Verwaltung Ihrer IP-Kameras – mit PoE-Versorgung, großzügigem Speicher und intelligenter Suche.",
          features: [
            {
              title: "Zentrale Kameraverwaltung",
              desc: "Alle IP-Kameras auf einem Gerät bündeln – Live-Ansicht, Aufzeichnung und Wiedergabe an einem Ort.",
              icon: Eye
            },
            {
              title: "PoE-Anschlüsse & einfache Installation",
              desc: "Kameras werden direkt am NVR mit Strom & Daten versorgt – ein Kabel pro Kamera, plug & play.",
              icon: CheckCircle2
            },
            {
              title: "Großer Speicher & smarte Suche",
              desc: "Tage- bis wochenlange Aufzeichnung mit Bewegungs- und KI-gestützter Ereignissuche zum schnellen Auffinden.",
              icon: Shield
            }
          ]
        };
      case "smarthome":
      case "smart-home":
        return {
          title: "Dein Zuhause. Smart vernetzt.",
          subtitle: "Smart Home & Videoüberwachung aus einer Hand – persönlich, aus der Region.",
          features: [
            {
              title: "Zentrale Hausautomation",
              desc: "Sichere Steuerung von Beleuchtung, Heizung und Sicherheit über ein einheitliches Dashboard.",
              icon: Zap
            },
            {
              title: "Lokale Steuerung & Datenschutz",
              desc: "Keine zwingende Cloud-Abhängigkeit – Ihre Smart-Home-Daten bleiben geschützt in Ihrem lokalen Netzwerk.",
              icon: Shield
            },
            {
              title: "Kompatible Funk- & Bussysteme",
              desc: "Integration gängiger Standards für maximale Flexibilität und Zukunftssicherheit.",
              icon: CheckCircle2
            }
          ]
        };
      default:
        return {
          title: `Speziallösungen für ${categoryName}`,
          subtitle: "Geprüfte Qualitätsprodukte und Beratung vom qualifizierten IT-Fachhändler.",
          features: [
            {
              title: "Fachberatung & Konfiguration",
              desc: "Unsere Spezialisten finden die optimale Komponente für Ihren individuellen Einsatzzweck.",
              icon: Award
            },
            {
              title: "Express-Versand & Lagerware",
              desc: "Direkt ab Lager lieferbar mit schneller Zustellung in ganz Deutschland, Österreich und der Schweiz.",
              icon: CheckCircle2
            },
            {
              title: "Qualitätsversprechen",
              desc: "Ausschließlich geprüfte Markenware mit voller Herstellergarantie.",
              icon: Shield
            }
          ]
        };
    }
  };

  const services = getCategoryServices();

  return (
    <div className="min-h-screen bg-white pb-16">
      
      {/* Kategorie-Kopfbereich nach Redesign-Prototyp: helle Studio-Bühne mit bis zu
          drei Produkten aus dieser Kategorie und Preis-Schildern. */}
      <section className="relative isolate overflow-hidden mx-4 sm:mx-6 lg:mx-8 mt-4 rounded-[28px] bg-[radial-gradient(70%_90%_at_70%_40%,#ffffff_0%,#f1f2f5_45%,#e2e5ea_100%)] text-[#111216] p-7 sm:p-10 lg:p-14">
        <div className="absolute -z-10 left-[30%] -right-[10%] -bottom-[40%] h-[70%] bg-[radial-gradient(closest-side,rgba(200,16,46,.16),transparent)] blur-[10px]" aria-hidden="true" />
        <div className={`max-w-7xl mx-auto grid grid-cols-1 ${heroProducts.length ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]" : ""} gap-8 lg:gap-12 items-center`}>
          <div>
            <span className="text-sm font-semibold text-[#ab0310]">{categoryName}</span>
            <h1 className="font-display font-semibold text-[32px] sm:text-[42px] lg:text-[50px] leading-[1.08] mt-2">
              {categoryInfo.h1 || (categoryId === "netzwerke" ? "Schnell. Sicher. Lückenlos." : services.title)}
            </h1>
            <p className="text-lg text-[#45474f] leading-relaxed max-w-[50ch] mt-4 mb-7">
              {categoryInfo.subtitle || (categoryId === "netzwerke" ? "Professionelle PoE-Switches, Mesh Access Points und Router für ein ausfallsicheres Netzwerk zu Hause und im Betrieb." : services.subtitle)}
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => document.getElementById(categoryId === "hotspot" && !filteredProducts.length ? "kategorie-loesungen" : "kategorie-produkte")?.scrollIntoView({ behavior: "smooth" })}
                className="bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold px-7 py-3.5 rounded-full shadow-lg shadow-[#ab0310]/25 transition-colors flex items-center gap-2 cursor-pointer"
              >
                {categoryId === "hotspot" && !filteredProducts.length ? "Unsere Lösungen ansehen" : "Produkte ansehen"} <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onOpenCallback(`Anfrage bezüglich Kategorie: ${categoryName}`)}
                className="text-[#111216] hover:bg-black/[.06] border border-black/15 font-semibold px-7 py-3.5 rounded-full transition-colors flex items-center gap-2 cursor-pointer"
              >
                <PhoneCall className="w-4 h-4" /> Beratung anfragen
              </button>
            </div>
          </div>

          {heroProducts.length > 0 && (
            <div className="relative w-full aspect-[16/11]" role="group" aria-label={`Auswahl aus ${categoryName}`}>
              <div className="absolute left-[6%] right-[6%] bottom-[14%] h-[12%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(17,18,22,.16),transparent)]" aria-hidden="true" />
              {heroProducts.map((p, idx) => {
                const pos = HERO_POS[heroProducts.length - 1][idx];
                return (
                  <a
                    key={p.id}
                    href={`/produkt/${productSlug(p)}/`}
                    onClick={(e) => { e.preventDefault(); onOpenProduct(p); }}
                    tabIndex={-1}
                    aria-hidden="true"
                    className={`absolute block mix-blend-multiply transition-transform duration-300 hover:-translate-y-1.5 ${pos.img}`}
                  >
                    <img
                      src={p.image}
                      alt=""
                      className="block w-full h-auto [mask-image:radial-gradient(75%_75%_at_50%_50%,#000_70%,transparent_100%)] [-webkit-mask-image:radial-gradient(75%_75%_at_50%_50%,#000_70%,transparent_100%)]"
                      decoding="async"
                      referrerPolicy="no-referrer"
                    />
                  </a>
                );
              })}
              {heroProducts.map((p, idx) => {
                const pos = HERO_POS[heroProducts.length - 1][idx];
                return (
                  <a
                    key={p.id + "-tag"}
                    href={`/produkt/${productSlug(p)}/`}
                    onClick={(e) => { e.preventDefault(); onOpenProduct(p); }}
                    className={`absolute bottom-[3%] -translate-x-1/2 inline-flex items-center gap-1.5 min-h-8 sm:min-h-9 px-2.5 sm:px-3.5 rounded-full text-xs sm:text-sm font-medium font-display whitespace-nowrap max-w-[29%] sm:max-w-[44%] bg-white/60 border border-white/90 shadow-[0_6px_18px_rgba(17,18,22,.08)] backdrop-blur-md hover:bg-white/90 transition-colors ${pos.tag}`}
                  >
                    <span className="truncate">{shortName(p.name)}</span>
                    <b className="hidden sm:inline shrink-0 font-semibold text-[#ab0310]">{formatPrice(p.price)} €</b>
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 1: Service & Dienstleistungen Explanation — für Hotspot in WirelessSections verschoben */}
      {categoryId !== "hotspot" && (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-sm font-semibold text-[#ab0310]">
            Dienstleistung & Service
          </span>
          <h2 className="text-3xl sm:text-4xl font-semibold font-display text-[#111216] mt-2">
            Warum IT-MARKET für {categoryName}?
          </h2>
          <p className="text-slate-600 text-lg mt-3">
            Wir liefern nicht nur einzelne Kartons, sondern durchdachte Gesamtlösungen inklusive Vorinstallation und technischem Support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.features.map((feat, idx) => {
            const IconComp = feat.icon;
            return (
              <div 
                key={idx}
                className="bg-slate-50 p-7 rounded-3xl border border-black/[.06] hover:bg-white hover:shadow-[0_20px_50px_-30px_rgba(17,18,22,.45)] transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#ab0310]/[.08] flex items-center justify-center text-[#ab0310] mb-5">
                  <IconComp className="w-6 h-6" />
                </div>
                <h3 className="font-semibold font-display text-[#111216] text-xl mb-2">
                  {feat.title}
                </h3>
                <p className="text-slate-600 text-[15px] leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
      )}

      {/* SECTION 2: PC-Konfigurator (Specifically embedded on PC-Hardware) */}
      {categoryId === "pc-hardware" && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <PcConfigurator onAddToCart={onAddToCart} onOpenCallback={onOpenCallback} configData={configuratorData} />
        </div>
      )}

      {/* SECTION 2B: Network Infrastructure Sections (IT-Market Standard for Netzwerke) */}
      {categoryId === "netzwerke" && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <NetworkSections onOpenCallback={onOpenCallback} />
        </div>
      )}

      {/* SECTION 2C: Wireless & Hotspot Service Landing (Dienstleistung, keine Produkte) */}
      {categoryId === "hotspot" && (
        <div id="kategorie-loesungen" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <WirelessSections onOpenCallback={onOpenCallback} />
        </div>
      )}

      {/* SECTION 3: Produkte – helle Bühne, Filter nach Marke, Sortierung.
          Bei reinen Dienstleistungs-Kategorien (Hotspot) nur, wenn Produkte vorhanden sind. */}
      {(categoryId !== "hotspot" || filteredProducts.length > 0) && (
      <section id="kategorie-produkte" className="scroll-mt-32 bg-slate-50 border-y border-black/[.04] py-16 sm:py-20">
       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 gap-6">
          <div>
            <span className="text-sm font-semibold text-[#ab0310]">Geprüfte Hardware</span>
            <h2 className="text-3xl sm:text-4xl font-semibold font-display text-[#111216] mt-2">
              {categoryName} <span className="text-slate-400 font-normal">({shownProducts.length})</span>
            </h2>
          </div>
          {filteredProducts.length > 1 && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              {brands.length > 2 && (
                <div className="flex flex-wrap gap-2" role="group" aria-label="Nach Marke filtern">
                  {brands.map((b) => (
                    <button
                      key={b}
                      onClick={() => setBrandFilter(b)}
                      aria-pressed={brandFilter === b}
                      className={`px-4 py-2 rounded-full text-[15px] font-medium border transition-all cursor-pointer ${
                        brandFilter === b ? "bg-[#111216] text-white border-[#111216]" : "bg-white text-slate-700 border-black/10 hover:border-black/25"
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              )}
              <label className="flex items-center gap-2 text-sm text-slate-500">
                <span className="sr-only sm:not-sr-only">Sortieren</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="bg-white border border-black/10 rounded-full px-4 py-2 text-[15px] text-slate-800 cursor-pointer"
                >
                  <option value="empfohlen">Empfohlen</option>
                  <option value="preis-auf">Preis aufsteigend</option>
                  <option value="preis-ab">Preis absteigend</option>
                </select>
              </label>
            </div>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-3xl border border-black/[.07]">
            <Info className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-xl font-semibold font-display text-[#111216]">Aktuell keine Einzelprodukte in dieser Ansicht</h3>
            <p className="text-slate-500 mt-2 max-w-md mx-auto">
              Sagen Sie uns, was Sie brauchen. Wir stellen Ihnen ein passendes Angebot zusammen.
            </p>
            <button
              onClick={() => onOpenCallback(`Anfrage bezüglich Produkte in ${categoryName}`)}
              className="mt-6 bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold px-6 py-3 rounded-full transition-colors cursor-pointer"
            >
              Individuelles Angebot anfragen
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {shownProducts.map(product => {
              const isWishlisted = wishlist.includes(product.id);
              const href = `/produkt/${productSlug(product)}/`;
              const open = (e: React.MouseEvent) => { e.preventDefault(); onOpenProduct(product); };
              const hasDiscount = !!product.discount && !/^-?0\s*%?$/.test(product.discount.trim());
              return (
                <article
                  key={product.id}
                  className="group relative bg-white rounded-[28px] border border-black/[.07] p-3 flex flex-col hover:-translate-y-1 hover:shadow-[0_30px_60px_-35px_rgba(17,18,22,.5)] transition-all duration-300"
                >
                  {hasDiscount && (
                    <span className="absolute top-6 left-6 z-20 bg-[#ab0310] text-white text-sm font-semibold px-3 py-0.5 rounded-full">{product.discount}</span>
                  )}
                  <button
                    onClick={() => onToggleWishlist(product.id)}
                    className={`absolute top-6 right-6 z-20 w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      isWishlisted ? "bg-[#ab0310] text-white" : "bg-white/80 text-slate-500 hover:text-[#ab0310] border border-black/5"
                    }`}
                    aria-label={isWishlisted ? "Von der Merkliste entfernen" : "Merken"}
                    aria-pressed={isWishlisted}
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? "fill-white" : ""}`} />
                  </button>

                  <a href={href} onClick={open} aria-label={product.name}
                    className="relative aspect-[4/3] rounded-[22px] bg-[radial-gradient(70%_70%_at_50%_45%,#ffffff_0%,#f3f4f6_70%,#eaebef_100%)] flex items-center justify-center p-8 overflow-hidden cursor-pointer">
                    {product.image && (product.image.startsWith("http") || product.image.startsWith("data:")) ? (
                      <img src={product.image} alt={product.imageAlt || product.name}
                        className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                        loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-28 h-28">
                        <CameraSvg type={getSvgType(product.image || "bullet")} isNightVision={false} isRecording={false} className="w-full h-full drop-shadow-lg" />
                      </div>
                    )}
                    <span className="absolute inset-x-[22%] bottom-[8%] h-4 rounded-[50%] bg-black/10 blur-lg pointer-events-none" />
                  </a>

                  <div className="px-3 pt-4 pb-2 flex flex-col flex-1">
                    <a href={href} onClick={open} className="cursor-pointer">
                      <h3 className="font-display font-semibold text-lg text-[#111216] leading-snug line-clamp-2 group-hover:text-[#ab0310] transition-colors">
                        {product.name}
                      </h3>
                    </a>
                    {(product.shortDescription && product.shortDescription.trim())
                      ? (descriptionHasHtml(product.shortDescription)
                          ? <div className="card-desc-fade mt-2 text-[15px] text-slate-600 leading-snug max-h-[110px] overflow-hidden">
                              <ProductDescription text={product.shortDescription} className="text-[15px] text-slate-600 leading-snug" />
                            </div>
                          : <p className="mt-2 text-[15px] text-slate-600 leading-snug line-clamp-3">{product.shortDescription}</p>)
                      : <p className="mt-2 text-[15px] text-slate-600 leading-snug line-clamp-3">{descriptionToPlain(product.description)}</p>}

                    <div className="mt-auto pt-5 flex items-end justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-display text-2xl font-semibold text-[#111216]">{formatPrice(product.price)} €</span>
                          {product.oldPrice && product.oldPrice > product.price && (
                            <span className="text-sm text-slate-400 line-through">{formatPrice(product.oldPrice)} €</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">inkl. MwSt. · {product.shippingStatus || "5–7 Werktage"}</div>
                      </div>
                      <button
                        onClick={() => setSelectedProductForModal(product)}
                        className="w-10 h-10 shrink-0 rounded-full border border-black/10 text-slate-500 hover:text-[#ab0310] hover:border-[#ab0310]/40 flex items-center justify-center transition-colors cursor-pointer"
                        aria-label={`Kurzinfo zu ${product.name}`}
                      >
                        <Info className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      onClick={() => onAddToCart(product)}
                      className="mt-4 w-full bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold py-3 px-4 rounded-full shadow-md shadow-[#ab0310]/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>In den Warenkorb</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <p className="text-sm text-slate-500 mt-8 text-center">Alle Preise inkl. 20 % MwSt., zzgl. Versand. Sie senden eine Anfrage und erhalten ein unverbindliches Angebot per E-Mail.</p>
       </div>
      </section>
      )}

      {/* Advisory Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="glow-dark text-white rounded-[28px] p-8 sm:p-10 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-xl font-extrabold font-display text-white">
              Sonderkonfiguration oder Geschäftskunden-Anfrage?
            </h3>
            <p className="text-slate-400 text-xs sm:text-sm max-w-2xl">
              Wir erstellen maßgeschneiderte Angebote für Behörden, KMUs und B2B-Kunden mit individuellen Zahlungszielen und Rabattstaffeln.
            </p>
          </div>

          <button
            onClick={() => onOpenCallback(`B2B Sonderanfrage für ${categoryName}`)}
            className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-lg transition-all shrink-0 cursor-pointer"
          >
            Sonderangebot anfordern
          </button>
        </div>
      </div>

      {selectedProductForModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white w-full max-w-3xl rounded-3xl p-5 sm:p-6 md:p-7 shadow-2xl border border-slate-100 overflow-hidden relative animate-fadeIn max-h-[92vh] overflow-y-auto">
            
            {/* Close */}
            <button 
              onClick={() => setSelectedProductForModal(null)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-7 items-start">
              
              {/* Product render preview */}
              <div className="md:col-span-5 bg-slate-50 rounded-2xl p-4 h-48 sm:h-56 md:h-64 flex items-center justify-center relative">
                <div className="w-full h-full flex items-center justify-center">
                  {selectedProductForModal.image && (selectedProductForModal.image.startsWith("http") || selectedProductForModal.image.startsWith("data:")) ? (
                    <img 
                      src={selectedProductForModal.image} 
                      alt={selectedProductForModal.imageAlt || selectedProductForModal.name} 
                      className="max-h-full max-w-full object-contain rounded-xl drop-shadow-xl animate-fadeIn"
                      loading="lazy" decoding="async" referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-36 h-36">
                      <CameraSvg
                        type={getSvgType(selectedProductForModal.image || "bullet")}
                        isNightVision={false}
                        className="w-full h-full drop-shadow-xl"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Details & Specs list */}
              <div className="md:col-span-7 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded uppercase tracking-wider">
                    {selectedProductForModal.category}
                  </span>
                  
                  <h3 className="text-lg sm:text-xl font-extrabold font-display text-slate-900 mt-2 mb-1 leading-snug">
                    {selectedProductForModal.name}
                  </h3>
                  
                  <p className="text-xs text-slate-600 leading-relaxed mb-3 line-clamp-3">
                    {descriptionToPlain(selectedProductForModal.description)}
                  </p>

                  {/* Technical specs table (Specs grid) */}
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1 mb-2">
                    Technische Spezifikationen
                  </h4>
                  {(() => {
                    const labels = getSpecLabels(selectedProductForModal.category);
                    const specItems = [
                      { label: labels.resolution, val: selectedProductForModal.specs.resolution },
                      { label: labels.viewAngle, val: selectedProductForModal.specs.viewAngle },
                      { label: labels.nightVision, val: selectedProductForModal.specs.nightVision },
                      { label: labels.storage, val: selectedProductForModal.specs.storage },
                      { label: labels.power, val: selectedProductForModal.specs.power },
                    ].filter(s => s.val);

                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        {specItems.map((spec, i) => (
                          <div key={i} className="flex items-start gap-1.5 leading-tight">
                            <span className="text-red-600 font-bold select-none shrink-0 mt-0.5">&gt;</span>
                            <span className="text-slate-800">
                              <strong className="font-semibold text-slate-900">{spec.label}:</strong> {spec.val}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* Action in Modal */}
                <button
                  onClick={() => {
                    onAddToCart(selectedProductForModal);
                    setSelectedProductForModal(null);
                  }}
                  className="w-full bg-red-600 text-white font-semibold py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm mt-4 hover:bg-red-700 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-red-600/20"
                >
                  <ShoppingBag className="w-4 h-4" />
                  In den Warenkorb ({formatPrice(selectedProductForModal.price)}€)
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
