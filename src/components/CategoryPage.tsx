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
import CameraSvg from "./CameraSvg";
import { CATEGORY_CONTENT, ContentBlock, CategoryFaq, CategoryAdvice, TrustStrip } from "./CategoryContent";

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
  [{ img: "left-[20%] bottom-[16%] w-[60%] z-[1]", tag: "left-1/2" }],
  [
    { img: "left-[2%] bottom-[16%] w-[46%] z-[1]", tag: "left-[25%]" },
    { img: "right-[2%] bottom-[22%] w-[46%] z-[2]", tag: "left-[75%]" },
  ],
  [
    { img: "left-0 bottom-[15%] w-[36%] z-[1]", tag: "left-[18%]" },
    { img: "left-[32%] bottom-[28%] w-[36%] z-[2]", tag: "left-1/2" },
    { img: "right-0 bottom-[13%] w-[36%] z-[1]", tag: "left-[82%]" },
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
  const content = CATEGORY_CONTENT[categoryId];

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

  const hasImg = (p: Product) => !!p.image && (p.image.startsWith("http") || p.image.startsWith("data:"));
  const groups = content?.groups || [];
  const inGroup = (p: Product, key: string) => {
    const g = groups.find((x) => x.key === key);
    return !!g && g.re.test(p.name || "");
  };
  const groupOf = (p: Product) => groups.find((g) => g.re.test(p.name || ""));
  const minPrice = (key: string) => {
    const ps = filteredProducts.filter((p) => inGroup(p, key)).map((p) => p.price).filter((n) => n > 0);
    return ps.length ? Math.min(...ps) : 0;
  };

  // Bühne im hellen Kopfbereich: pro Schild-Gruppe das erste Produkt mit Foto, sonst Bestseller.
  const heroProducts = (() => {
    const picked: Product[] = [];
    (content?.hero?.tags || []).forEach((t) => {
      if (!t.group) return;
      const p = filteredProducts.find((x) => hasImg(x) && inGroup(x, t.group!) && !picked.includes(x));
      if (p) picked.push(p);
    });
    if (picked.length >= 2) return picked.slice(0, 3);
    return [...filteredProducts].filter(hasImg).sort((a, b) => Number(!!b.isBestseller) - Number(!!a.isBestseller)).slice(0, 3);
  })();

  const brandOf = (p: Product) => (p.name || "").trim().split(/\s+/)[0] || "";
  // Filter: nach Gerätetyp (Prototyp), wenn für die Kategorie definiert – sonst nach Marke.
  const filterTabs = useMemo(() => {
    if (groups.length) {
      return [{ key: "Alle", label: "Alle", n: filteredProducts.length }, ...groups.map((g) => ({ key: g.key, label: g.label, n: filteredProducts.filter((p) => inGroup(p, g.key)).length })).filter((t) => t.n > 0)];
    }
    const set = Array.from(new Set(filteredProducts.map(brandOf).filter(Boolean))).sort((a, b) => a.localeCompare(b, "de"));
    return [{ key: "Alle", label: "Alle", n: filteredProducts.length }, ...set.map((b) => ({ key: b, label: b, n: filteredProducts.filter((p) => brandOf(p) === b).length }))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredProducts, categoryId]);
  const shownProducts = useMemo(() => {
    const list = brandFilter === "Alle" ? filteredProducts : filteredProducts.filter((p) => (groups.length ? inGroup(p, brandFilter) : brandOf(p) === brandFilter));
    if (sortBy === "preis-auf") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "preis-ab") return [...list].sort((a, b) => b.price - a.price);
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredProducts, brandFilter, sortBy, categoryId]);
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const off = (document.getElementById("main-header")?.offsetHeight || 80) + 12;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: "smooth" });
  };
  const pickGroup = (key?: string, href?: string) => {
    if (key) { setBrandFilter(key); scrollTo("kategorie-produkte"); }
    else if (href) scrollTo(href);
  };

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
      
      {/* Kategorie-Kopfbereich nach Redesign-Prototyp: dunkel mit freigestellten Geräten (NAS, PC)
          oder helle Studio-Bühne mit Produkten aus dieser Kategorie. */}
      {(() => {
        const h = content?.hero;
        const dark = !!h?.dark;
        const title = h?.h1 || categoryInfo.h1 || services.title;
        const text = h?.text || categoryInfo.subtitle || services.subtitle;
        const ctaTarget = h?.ctaTarget && document.getElementById(h.ctaTarget) ? h.ctaTarget : "kategorie-produkte";
        const tags = h?.tags || [];
        const tagCls = dark
          ? "bg-white/10 border border-white/20 text-white hover:bg-white/20"
          : "bg-white/60 border border-white/90 text-[#111216] shadow-[0_6px_18px_rgba(17,18,22,.08)] hover:bg-white/90";
        return (
          <section className={`relative isolate overflow-hidden mx-4 sm:mx-6 lg:mx-8 mt-4 rounded-[28px] p-7 sm:p-10 lg:p-14 ${dark ? "glow-dark text-white" : "bg-[radial-gradient(70%_90%_at_70%_40%,#ffffff_0%,#f1f2f5_45%,#e2e5ea_100%)] text-[#111216]"}`}>
            {!dark && <div className="absolute -z-10 left-[30%] -right-[10%] -bottom-[40%] h-[70%] bg-[radial-gradient(closest-side,rgba(200,16,46,.16),transparent)] blur-[10px]" aria-hidden="true" />}
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-8 lg:gap-12 items-center">
              <div>
                <h1 className="font-display font-bold tracking-[-0.02em] text-[32px] sm:text-[42px] lg:text-[50px] leading-[1.08]">{title}</h1>
                <p className={`text-lg leading-relaxed max-w-[50ch] mt-[18px] mb-[26px] ${dark ? "text-[#d4d5dc]" : "text-[#45474f]"}`}>{text}</p>
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => scrollTo(ctaTarget)} className="inline-flex items-center min-h-12 px-[22px] rounded-[10px] bg-[#ab0310] hover:bg-[#86020c] text-white font-display font-semibold text-base border-2 border-transparent transition-colors cursor-pointer">
                    {h?.cta || "Produkte ansehen"}
                  </button>
                  <button onClick={() => onOpenCallback(`Anfrage: ${categoryName}`)} className={`inline-flex items-center min-h-12 px-[22px] rounded-[10px] font-display font-semibold text-base border-2 border-current bg-transparent transition-colors cursor-pointer ${dark ? "text-white hover:bg-white/10" : "text-[#111216] hover:bg-black/[.06]"}`}>
                    {h?.ghost || "Beratung anfragen"}
                  </button>
                </div>
              </div>

              {(dark ? (h?.art?.length || 0) > 0 : heroProducts.length > 0) && (
                <div className="@container relative w-full aspect-[16/11] isolate" role="group" aria-label={`Auswahl aus ${categoryName}`}>
                  {dark ? (
                    <>
                      <div className="absolute inset-[4%_10%_18%] -z-[2] blur-[8px] bg-[radial-gradient(closest-side,rgba(255,255,255,.16),rgba(200,16,46,.18)_55%,transparent)]" aria-hidden="true" />
                      <div className="absolute left-[2%] right-[2%] bottom-[13%] h-[16%] -z-[1] rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,255,255,.14),rgba(255,255,255,.04)_60%,transparent)]" aria-hidden="true" />
                      {h!.art!.map((a, i) => (
                        <button key={a.img} type="button" tabIndex={-1} aria-hidden="true" onClick={() => pickGroup(tags[i]?.group)}
                          className={`absolute bottom-[21%] block transition-transform duration-300 hover:-translate-y-2 cursor-pointer ${a.pos}`}>
                          <img src={a.img} alt="" className="block h-full w-auto mx-auto [filter:drop-shadow(0_18px_24px_rgba(0,0,0,.55))]" decoding="async" />
                        </button>
                      ))}
                    </>
                  ) : (
                    <>
                      <div className="absolute left-[6%] right-[6%] bottom-[14%] h-[12%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(17,18,22,.16),transparent)]" aria-hidden="true" />
                      {heroProducts.map((p, idx) => {
                        const pos = HERO_POS[heroProducts.length - 1][idx];
                        return (
                          <a key={p.id} href={`/produkt/${productSlug(p)}/`} onClick={(e) => { e.preventDefault(); onOpenProduct(p); }} tabIndex={-1} aria-hidden="true"
                            className={`absolute block mix-blend-multiply transition-transform duration-300 hover:-translate-y-1.5 ${pos.img}`}>
                            <img src={p.image} alt="" className="block w-full h-auto [mask-image:radial-gradient(closest-side,#000_58%,transparent_99%)] [-webkit-mask-image:radial-gradient(closest-side,#000_58%,transparent_99%)]" decoding="async" referrerPolicy="no-referrer" />
                          </a>
                        );
                      })}
                    </>
                  )}
                  {tags.map((t) => {
                    const price = t.group ? minPrice(t.group) : 0;
                    if (t.group && !filteredProducts.some((p) => inGroup(p, t.group!))) return null;
                    return (
                      <button key={t.label} type="button" onClick={() => pickGroup(t.group, t.href)}
                        className={`absolute bottom-[3%] -translate-x-1/2 w-max inline-flex items-center gap-1.5 min-h-9 px-2.5 sm:px-3.5 rounded-full font-display font-medium text-[13px] sm:text-sm whitespace-nowrap backdrop-blur-md transition-colors cursor-pointer ${tagCls} ${t.pos}`}>
                        {t.label}
                        {price > 0 && <b className={`hidden @[600px]:inline font-semibold ${dark ? "text-[#ff8a95]" : "text-[#ab0310]"}`}>ab {formatPrice(price)} €</b>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        );
      })()}

      <TrustStrip items={content?.trust} />

      {/* Erklär-Abschnitte vor den Produkten (Hotspot, Smart Home) */}
      {content?.before?.map((blk) => <React.Fragment key={blk.id}><ContentBlock b={blk} serviceOptions={configuratorData?.serviceOptions} /></React.Fragment>)}

      {/* SECTION 3: Produkte – helle Bühne, Filter nach Marke, Sortierung.
          Bei reinen Dienstleistungs-Kategorien (Hotspot) nur, wenn Produkte vorhanden sind. */}
      {(categoryId !== "hotspot" || filteredProducts.length > 0) && (
      <section id="kategorie-produkte" className="scroll-mt-32 py-14 sm:py-20">
       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-display font-semibold text-3xl sm:text-4xl text-[#111216] leading-tight">{content?.prodTitle || categoryName}</h2>
        {content?.prodLead && <p className="text-lg text-slate-600 leading-relaxed max-w-[62ch] mt-3">{content.prodLead}</p>}
        {filteredProducts.length > 1 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-8 mb-6">
            <div className="flex flex-wrap gap-2" role="group" aria-label={groups.length ? "Nach Gerätetyp filtern" : "Nach Marke filtern"}>
              {filterTabs.length > 2 && filterTabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setBrandFilter(t.key)}
                  aria-pressed={brandFilter === t.key}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[15px] font-medium border transition-colors cursor-pointer ${
                    brandFilter === t.key ? "bg-[#111216] text-white border-[#111216]" : "bg-white text-slate-700 border-black/10 hover:border-black/25"
                  }`}
                >
                  {t.label}<b className={`text-xs font-semibold ${brandFilter === t.key ? "text-white/70" : "text-slate-400"}`}>{t.n}</b>
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-500 shrink-0">
              Sortieren
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} className="bg-white border border-black/10 rounded-[10px] px-3 py-2 text-[15px] text-slate-800 cursor-pointer">
                <option value="empfohlen">Empfehlung</option>
                <option value="preis-auf">Preis aufsteigend</option>
                <option value="preis-ab">Preis absteigend</option>
              </select>
            </label>
          </div>
        )}
        {filteredProducts.length <= 1 && <div className="mt-8" />}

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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {shownProducts.map(product => {
              const isWishlisted = wishlist.includes(product.id);
              const href = `/produkt/${productSlug(product)}/`;
              const open = (e: React.MouseEvent) => { e.preventDefault(); onOpenProduct(product); };
              const pct = product.oldPrice && product.oldPrice > product.price ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
              const kind = groupOf(product)?.label;
              return (
                <article
                  key={product.id}
                  className="group relative bg-white rounded-[18px] border border-black/[.08] overflow-hidden flex flex-col hover:shadow-[0_24px_50px_-30px_rgba(17,18,22,.45)] transition-shadow duration-300"
                >
                  {product.isBestseller && (
                    <span className="absolute top-3 left-3 z-20 bg-white/90 border border-black/5 text-[#111216] text-[13px] font-medium px-2.5 py-0.5 rounded-full">Beliebt</span>
                  )}
                  {pct >= 3 && (
                    <span className="absolute top-3 right-14 z-20 bg-[#ab0310] text-white text-[13px] font-semibold px-2.5 py-0.5 rounded-full">−{pct} %</span>
                  )}
                  <button
                    onClick={() => onToggleWishlist(product.id)}
                    className={`absolute top-2.5 right-3 z-20 w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      isWishlisted ? "bg-[#ab0310] text-white" : "bg-white/80 text-slate-500 hover:text-[#ab0310] border border-black/5"
                    }`}
                    aria-label={isWishlisted ? "Von der Merkliste entfernen" : "Merken"}
                    aria-pressed={isWishlisted}
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? "fill-white" : ""}`} />
                  </button>

                  <a href={href} onClick={open} aria-label={product.name}
                    className="relative aspect-[4/3] bg-[radial-gradient(70%_70%_at_50%_45%,#ffffff_0%,#f3f4f6_70%,#eaebef_100%)] border-b border-black/[.06] flex items-center justify-center p-6 overflow-hidden cursor-pointer">
                    {product.image && (product.image.startsWith("http") || product.image.startsWith("data:")) ? (
                      <img src={product.image} alt={product.imageAlt || product.name}
                        className="max-h-full max-w-full object-contain mix-blend-multiply brightness-[1.03] transition-transform duration-500 group-hover:scale-105"
                        loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-28 h-28">
                        <CameraSvg type={getSvgType(product.image || "bullet")} isNightVision={false} isRecording={false} className="w-full h-full drop-shadow-lg" />
                      </div>
                    )}
                    <span className="absolute inset-x-[22%] bottom-[8%] h-4 rounded-[50%] bg-black/10 blur-lg pointer-events-none" />
                  </a>

                  <div className="p-[18px] pt-4 flex flex-col flex-1">
                    <span className="text-sm text-slate-500 mb-1">{[content?.noBrand ? "" : brandOf(product), kind].filter(Boolean).join(" · ")}</span>
                    <a href={href} onClick={open} className="cursor-pointer">
                      <h3 className="font-display font-semibold text-[17px] text-[#111216] leading-snug line-clamp-2 group-hover:text-[#ab0310] transition-colors">
                        {product.name}
                      </h3>
                    </a>
                    {(() => {
                      // Karte: Einleitungssatz (max. 2 Zeilen) + bis zu 3 Punkte mit Häkchen.
                      // Quelle: Merkmale des Produkts, sonst die Aufzählung in der Kurzbeschreibung.
                      const short = (product.shortDescription || "").trim();
                      const strip = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
                      const shortItems = Array.from(short.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)).map((m) => strip(m[1])).filter(Boolean);
                      const feats = Array.isArray(product.features) ? product.features.filter(Boolean) : [];
                      const bullets = (feats.length ? feats : shortItems).slice(0, 3);
                      const leadSrc = short ? (descriptionHasHtml(short) ? strip((short.match(/<p[^>]*>([\s\S]*?)<\/p>/i) || ["", short.replace(/<ul[\s\S]*$/i, "")])[1]) : short) : descriptionToPlain(product.description);
                      return (
                        <>
                          {leadSrc && <p className={`mt-2 text-[15px] text-slate-600 leading-snug ${bullets.length ? "line-clamp-2" : "line-clamp-3"}`}>{leadSrc}</p>}
                          {bullets.length > 0 && (
                            <ul className="mt-3 grid gap-1.5">
                              {bullets.map((f, i) => (
                                <li key={i} className="flex gap-2 text-[15px] text-slate-600 leading-snug"><Check className="w-4 h-4 text-[#c8102e] shrink-0 mt-0.5" />{f}</li>
                              ))}
                            </ul>
                          )}
                        </>
                      );
                    })()}

                    <div className="mt-auto pt-5 flex items-end justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-display text-[22px] font-bold text-[#111216] whitespace-nowrap">{formatPrice(product.price)} €</span>
                          {pct >= 3 && (
                            <span className="text-sm text-slate-500 line-through">{formatPrice(product.oldPrice!)} €</span>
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

                    <div className="mt-4 grid grid-cols-1 gap-2">
                    <button
                      onClick={() => onAddToCart(product)}
                      className="w-full min-h-[46px] bg-[#ab0310] hover:bg-[#86020c] text-white font-display font-semibold text-[15px] px-3 rounded-[10px] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>In den Warenkorb</span>
                    </button>
                    <button
                      onClick={() => onOpenCallback(`Angebot mit Einrichtung: ${product.name}`)}
                      className="w-full min-h-[46px] border-2 border-black/10 hover:border-[#111216] text-[#111216] font-display font-semibold text-[15px] px-3 rounded-[10px] transition-colors cursor-pointer"
                    >
                      Mit Einrichtung
                    </button>
                    </div>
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

      {/* Erklär-Abschnitte nach den Produkten, Fragen, Beratung (Redesign-Prototyp) */}
      {content?.after.map((blk) => <React.Fragment key={blk.id}><ContentBlock b={blk} serviceOptions={configuratorData?.serviceOptions} /></React.Fragment>)}
      {content && <CategoryFaq title={content.faqTitle} faq={content.faq} />}
      <CategoryAdvice
        title={content?.advice.title || `${categoryName} planen und einrichten lassen`}
        text={content?.advice.text || "Wir beraten Sie persönlich, stellen die passende Hardware zusammen und richten alles bei Ihnen ein. Den Preis nennen wir Ihnen nach dem kostenlosen Erstgespräch."}
        button={content?.advice.button}
        onRequest={() => onOpenCallback(`Beratung: ${categoryName}`)}
      />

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
                  <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded uppercase tracking-wider">
                    {selectedProductForModal.category}
                  </span>
                  
                  <h3 className="text-lg sm:text-xl font-extrabold font-display text-slate-900 mt-2 mb-1 leading-snug">
                    {selectedProductForModal.name}
                  </h3>
                  
                  <p className="text-xs text-slate-600 leading-relaxed mb-3 line-clamp-3">
                    {descriptionToPlain(selectedProductForModal.description)}
                  </p>

                  {/* Technical specs table (Specs grid) */}
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1 mb-2">
                    Technische Spezifikationen
                  </h4>
                  {(() => {
                    const labels = getSpecLabels(selectedProductForModal.category, selectedProductForModal.name);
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
