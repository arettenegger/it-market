import React, { useEffect, useRef, useState } from "react";
import { Product, getSpecLabels, formatPrice } from "../types";
import { CATEGORIES } from "../data";
import { isDrive, baysOf, capacityTB } from "../lib/drives";
import { productSlug, categoryIdFromName } from "../lib/slug";
import CameraSvg from "./CameraSvg";
import { ArrowLeft, ArrowRight, ChevronRight, ShoppingBag, PhoneCall, Check, Truck, ShieldCheck, MapPin, Minus, Plus, HardDrive } from "lucide-react";
import ProductDescription, { descriptionToPlain } from "./ProductDescription";

interface ProductPageProps {
  product: Product | null;
  allProducts: Product[];
  dataConfirmed?: boolean;
  onAddToCart: (product: Product, quantity?: number) => void;
  onBackToHome: () => void;
  onSelectCategory: (catName: string) => void;
  onOpenProduct: (product: Product) => void;
  onOpenCallback: (prefilledMsg?: string) => void;
}

const SITE = "https://it-market.at";

function svgType(imageName: string): "bullet" | "dome" | "ptz" | "set" | "smarthome" | "nas" | "netzwerk" {
  const n = (imageName || "").toLowerCase();
  if (n.includes("dome")) return "dome";
  if (n.includes("ptz")) return "ptz";
  if (n.includes("set")) return "set";
  if (n.includes("smarthome") || n.includes("smart")) return "smarthome";
  if (n.includes("nas")) return "nas";
  if (n.includes("netzwerk")) return "netzwerk";
  return "bullet";
}

const DEFAULT_PRODUCT_IMAGE = "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?q=80&w=800&auto=format&fit=crop";

export default function ProductPage({
  product,
  allProducts,
  dataConfirmed = true,
  onAddToCart,
  onBackToHome,
  onSelectCategory,
  onOpenProduct,
  onOpenCallback,
}: ProductPageProps) {
  const [qty, setQty] = useState(1);
  const [driveId, setDriveId] = useState<string>("");
  const [driveQty, setDriveQty] = useState<number>(0);
  const [showBar, setShowBar] = useState(false);
  const buyRef = useRef<HTMLDivElement>(null);
  // Sprungmarken kleben direkt unter der Kopfzeile – deren Höhe hängt von der Bildschirmbreite ab.
  const [headerH, setHeaderH] = useState(64);
  // Sprungmarke „Technische Daten“ auf die Überschrift in der Beschreibung setzen, falls dort eine Tabelle steht.
  useEffect(() => {
    if (document.getElementById("daten")) return;
    const h = Array.from(document.querySelectorAll("#ueberblick h2, #ueberblick h3")).find((x) => /technische daten/i.test(x.textContent || ""));
    const target = h || document.querySelector("#ueberblick table");
    if (target) { target.id = "daten"; (target as HTMLElement).style.scrollMarginTop = "10rem"; }
  });
  useEffect(() => {
    const m = () => { const h = document.getElementById("main-header"); setHeaderH(h?.dataset.hidden ? 0 : h?.offsetHeight || 64); };
    m();
    window.addEventListener("resize", m);
    window.addEventListener("it-market:header-resize", m);
    return () => { window.removeEventListener("resize", m); window.removeEventListener("it-market:header-resize", m); };
  }, []);
  useEffect(() => {
    setQty(1);
    setDriveId("");
    setDriveQty(0);
    const onScroll = () => {
      const el = buyRef.current;
      setShowBar(!!el && el.getBoundingClientRect().bottom < 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [product?.id]);
  // Solange noch keine ECHTEN Cloud-Daten bestaetigt sind und das Produkt (noch)
  // nicht da ist: Ladeanzeige statt "nicht gefunden" – verhindert faelschliches
  // noindex bei Googlebot, wenn Firestore nicht erreichbar ist.
  if (!product && !dataConfirmed) {
    return (
      <div className="min-h-[60vh] max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-8 h-8 border-2 border-slate-300 border-t-[#C8102E] rounded-full animate-spin mb-4" />
        <p className="text-slate-500 text-sm">Produkt wird geladen …</p>
      </div>
    );
  }
  // Produkt wirklich nicht gefunden (Cloud geladen, Slug existiert nicht) -> noindex.
  if (!product) {
    return (
      <div className="min-h-[60vh] max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-black text-slate-900 mb-3">Produkt nicht gefunden</h1>
        <p className="text-slate-500 text-sm mb-8">Dieses Produkt ist nicht mehr verfügbar oder der Link ist veraltet.</p>
        <button onClick={onBackToHome} className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-5 py-3 rounded-xl transition-all cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Zur Startseite
        </button>
      </div>
    );
  }

  const catId = categoryIdFromName(product.category);
  const catEntry = CATEGORIES.find((c) => c.id === catId);
  const catName = catEntry?.name || product.category;
  const canonical = `${SITE}/produkt/${productSlug(product)}/`;
  const hasRealImage = !!product.image && (product.image.startsWith("http") || product.image.startsWith("data:"));
  const labels = getSpecLabels(product.category, product.name);
  const specItems = [
    { label: labels.resolution, val: product.specs?.resolution },
    { label: labels.viewAngle, val: product.specs?.viewAngle },
    { label: labels.nightVision, val: product.specs?.nightVision },
    { label: labels.storage, val: product.specs?.storage },
    { label: labels.power, val: product.specs?.power },
  ].filter((s) => s.val && !/^\s*(keine?|kein wert|-+|–|—|n\/a|k\.\s?a\.?|entfällt)\s*$/i.test(String(s.val)));

  const brand = (product.name || "").trim().split(/\s+/)[0] || "IT-MARKET";

  // Ähnliche Produkte (gleiche Kategorie, ohne das aktuelle)
  const productIsDrive = isDrive(product);
  const related = allProducts
    .filter((p) => p.id !== product.id && categoryIdFromName(p.category) === catId && isDrive(p) === productIsDrive)
    .slice(0, 4);

  // NAS: passende Festplatten zum Mitbestellen (Produkte der NAS-Kategorie mit Laufwerks-Namen)
  const isNasDevice = catId === "nas" && !productIsDrive;
  const bays = isNasDevice ? baysOf(product) : null;
  const drives = isNasDevice
    ? allProducts.filter((p) => categoryIdFromName(p.category) === "nas" && isDrive(p) && p.price > 0)
        .sort((a, b) => (capacityTB(a) ?? 0) - (capacityTB(b) ?? 0) || a.price - b.price)
    : [];
  const drive = drives.find((d) => d.id === driveId) || null;
  const driveCount = Math.min(Math.max(1, driveQty || bays || 2), bays || 8);
  const driveCap = drive ? capacityTB(drive) : null;
  const fmtTB = (n: number) => `${String(Math.round(n * 10) / 10).replace(".", ",")} TB`;
  const raidHint = !drive || !driveCap ? "" :
    driveCount === 1 ? `${fmtTB(driveCap)} Speicher – ohne Ausfallsicherung` :
    driveCount === 2 ? `${fmtTB(driveCap)} nutzbar im RAID 1 (gespiegelt, eine Platte darf ausfallen)` :
    `${fmtTB(driveCap * (driveCount - 1))} nutzbar im RAID 5 (eine Platte darf ausfallen)`;
  const addAllToCart = () => {
    onAddToCart(product, qty);
    if (drive) onAddToCart(drive, driveCount * qty);
  };

  // JSON-LD: Product + BreadcrumbList
  const productLd: any = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product.name,
    description: product.metaDescription || descriptionToPlain(product.description),
    sku: product.id,
    brand: { "@type": "Brand", name: brand },
    category: product.category,
    offers: {
      "@type": "Offer",
      url: canonical,
      priceCurrency: "EUR",
      price: Number(product.price || 0).toFixed(2),
      itemCondition: "https://schema.org/NewCondition",
      availability: product.inStock && product.supplierAvailable ? "https://schema.org/InStock" : product.inStock ? "https://schema.org/BackOrder" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: "IT-MARKET" },
    },
  };
  // image ist für Merchant-Listings Pflicht – bei Produkten ohne eigenes Bild das Kategoriebild verwenden.
  productLd.image = [hasRealImage ? product.image : (catEntry?.image || DEFAULT_PRODUCT_IMAGE)];

  const breadcrumbLd = {
    "@context": "https://schema.org/",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startseite", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: catName, item: `${SITE}/kategorie/${catId}/` },
      { "@type": "ListItem", position: 3, name: product.name },
    ],
  };

  // Kurzer Einleitungssatz unter dem Namen: höchstens zwei Sätze bzw. rund 200 Zeichen.
  const pitch = (() => {
    const src = descriptionToPlain((product.shortDescription || "").trim() || product.description || "").replace(/\s+/g, " ").trim();
    let out = "";
    for (const sentence of src.split(/(?<=[.!?])\s+/)) {
      if (out && (out + " " + sentence).length > 200) break;
      out = out ? out + " " + sentence : sentence;
      if (out.length > 120) break;
    }
    return out.length > 240 ? out.slice(0, 237).replace(/\s+\S*$/, "") + " …" : out;
  })();
  const features = Array.isArray(product.features) ? product.features.filter(Boolean) : [];
  // Streichpreis nur zeigen, wenn die Ersparnis spürbar ist (ab 3 %), sonst wirkt es unseriös (z. B. 0,01 €).
  const saving = product.oldPrice && product.oldPrice > product.price && (product.oldPrice - product.price) / product.oldPrice >= 0.03 ? product.oldPrice - product.price : 0;
  const goCat = (e: React.MouseEvent) => { e.preventDefault(); onSelectCategory(catName); };
  // Hat die Beschreibung eine eigene Tabelle (z. B. „Technische Daten“), gilt diese –
  // der Block aus den Spezifikations-Feldern wird dann nicht zusätzlich angezeigt.
  const descHasTable = /<table[\s>]/i.test(product.description || "") || /^\s*\|.+\|\s*$/m.test(product.description || "");
  const showSpecs = specItems.length > 0 && !descHasTable;
  const anchors = [
    { id: "ueberblick", label: "Überblick", show: features.length > 0 || !!product.description?.trim() },
    { id: "daten", label: "Technische Daten", show: showSpecs || descHasTable },
    { id: "alternativen", label: "Alternativen", show: related.length > 0 },
    { id: "beratung", label: "Beratung", show: true },
  ].filter((a) => a.show);
  const stage = (cls: string) =>
    hasRealImage ? (
      <img src={product.image} alt={product.imageAlt || product.name} className={`${cls} object-contain mix-blend-multiply brightness-[1.03]`} decoding="async" referrerPolicy="no-referrer" />
    ) : (
      <div className="w-52 h-52"><CameraSvg type={svgType(product.image || "bullet")} isNightVision={false} className="w-full h-full drop-shadow-xl" /></div>
    );

  return (
    <div className="bg-white">
      {/* Client-seitiges Schema (Prerender liefert es zusätzlich statisch) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Breadcrumb (echte Links) */}
        <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1 text-sm text-slate-500 mb-6">
          <a href="/" onClick={(e) => { e.preventDefault(); onBackToHome(); }} className="py-2 hover:text-[#ab0310] cursor-pointer">Start</a>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <a href={`/kategorie/${catId}/`} onClick={goCat} className="py-2 hover:text-[#ab0310] cursor-pointer">{catName}</a>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="text-slate-800 font-medium line-clamp-1">{product.name}</span>
        </nav>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Bühne */}
          <div className="lg:col-span-7 lg:sticky lg:top-28">
            <div className="relative aspect-[4/3] rounded-[28px] overflow-hidden flex items-center justify-center p-8 sm:p-12 bg-[radial-gradient(70%_70%_at_50%_45%,#ffffff_0%,#f3f4f6_70%,#e9eaee_100%)] border border-black/5">
              {product.discount && (
                <span className="absolute top-5 left-5 z-10 bg-[#ab0310] text-white text-sm font-semibold px-3 py-1 rounded-full">{product.discount}</span>
              )}
              {stage("max-h-full max-w-full")}
              <div className="absolute inset-x-[18%] bottom-[7%] h-6 rounded-[50%] bg-black/10 blur-xl pointer-events-none" />
            </div>
          </div>

          {/* Kaufbox */}
          <div className="lg:col-span-5 flex flex-col" ref={buyRef}>
            <a href={`/kategorie/${catId}/`} onClick={goCat} className="self-start py-1 text-sm font-semibold text-[#ab0310] cursor-pointer">
              {brand} · {catName}
            </a>
            <h1 className="font-display font-semibold text-3xl sm:text-4xl text-[#111216] leading-tight mt-2">{product.name}</h1>
            {pitch && <p className="text-lg text-slate-600 leading-relaxed mt-3">{pitch}</p>}

            {features.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-5">
                {features.slice(0, 4).map((f, i) => (
                  <span key={i} className="text-sm text-slate-700 bg-slate-100 border border-black/5 rounded-full px-3 py-1">{f}</span>
                ))}
              </div>
            )}

            <div className="mt-6 rounded-3xl border border-black/[.07] bg-white shadow-[0_20px_50px_-30px_rgba(17,18,22,.35)] p-5 sm:p-6">
              <div className="flex items-baseline flex-wrap gap-x-3 gap-y-1">
                <span className="font-display text-4xl font-semibold text-[#111216]">{formatPrice(product.price)} €</span>
                {saving > 0 && (
                  <>
                    <span className="text-lg text-slate-500 line-through">{formatPrice(product.oldPrice!)} €</span>
                    <span className="text-sm font-semibold text-[#ab0310] bg-[#ab0310]/[.08] rounded-full px-2.5 py-0.5">Sie sparen {formatPrice(saving)} €</span>
                  </>
                )}
              </div>
              <p className="text-sm text-slate-500 mt-1">inkl. 20 % MwSt., zzgl. Versand</p>
              <p className="flex items-center gap-2 text-sm text-slate-700 mt-3">
                <span className={`w-2 h-2 rounded-full ${product.inStock && product.supplierAvailable ? "bg-emerald-500" : product.inStock ? "bg-amber-500" : "bg-slate-400"}`} aria-hidden="true" />
                {product.inStock && product.supplierAvailable
                  ? `Lieferbar · ca. ${product.shippingStatus || "5–7 Werktage"}`
                  : product.inStock ? `Auf Bestellung · ${product.shippingStatus || "5–7 Werktage"}` : "Derzeit nicht lieferbar – gerne Alternative auf Anfrage"}
              </p>

              {isNasDevice && (
                <div className="mt-5 rounded-2xl bg-slate-50 border border-black/[.06] p-4">
                  <label htmlFor="nas-drive" className="flex items-center gap-2 text-sm font-semibold text-[#111216]">
                    <HardDrive className="w-4 h-4 text-[#ab0310]" /> Festplatten dazu{bays ? <span className="font-normal text-slate-500">· {bays} Schächte</span> : null}
                  </label>
                  {drives.length > 0 ? (
                    <>
                      <select
                        id="nas-drive"
                        value={driveId}
                        onChange={(e) => { setDriveId(e.target.value); if (!driveQty) setDriveQty(bays || 2); }}
                        className="mt-2 w-full h-11 rounded-[10px] border border-black/10 bg-white px-3 text-[15px] text-[#111216] focus:border-[#ab0310] focus:ring-2 focus:ring-[#ab0310]/15 outline-none cursor-pointer"
                      >
                        <option value="">Ohne Festplatten</option>
                        {drives.map((d) => (
                          <option key={d.id} value={d.id}>{d.name} – {formatPrice(d.price)} €</option>
                        ))}
                      </select>
                      {drive && (
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <div className="flex items-center rounded-full border border-black/10 bg-white" role="group" aria-label="Anzahl Festplatten">
                            <button type="button" onClick={() => setDriveQty(Math.max(1, driveCount - 1))} className="w-9 h-9 flex items-center justify-center text-slate-600 hover:text-[#ab0310] cursor-pointer" aria-label="Eine Festplatte weniger"><Minus className="w-3.5 h-3.5" /></button>
                            <output className="w-5 text-center text-sm font-semibold" aria-live="polite">{driveCount}</output>
                            <button type="button" onClick={() => setDriveQty(Math.min(bays || 8, driveCount + 1))} className="w-9 h-9 flex items-center justify-center text-slate-600 hover:text-[#ab0310] cursor-pointer" aria-label="Eine Festplatte mehr"><Plus className="w-3.5 h-3.5" /></button>
                          </div>
                          <span className="text-sm text-slate-600">× {formatPrice(drive.price)} € = <strong className="text-[#111216]">{formatPrice(drive.price * driveCount)} €</strong></span>
                          {raidHint && <span className="basis-full text-sm text-slate-500">{raidHint}</span>}
                          <span className="basis-full text-sm font-semibold text-[#111216]">Gesamt: {formatPrice(product.price * qty + drive.price * driveCount * qty)} €</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="mt-1.5 text-sm text-slate-600">
                      Wir bauen passende NAS-Festplatten auf Wunsch gleich ein und richten alles ein.{" "}
                      <button type="button" onClick={() => onOpenCallback(`Festplatten für ${product.name}`)} className="font-semibold text-[#ab0310] hover:text-[#86020c] cursor-pointer">Festplatten anfragen</button>
                    </p>
                  )}
                </div>
              )}

              <div className="flex gap-3 mt-5">
                <div className="flex items-center rounded-full border border-black/10" role="group" aria-label="Menge">
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-11 h-12 flex items-center justify-center text-slate-600 hover:text-[#ab0310] cursor-pointer" aria-label="Weniger"><Minus className="w-4 h-4" /></button>
                  <output className="w-6 text-center font-semibold" aria-live="polite">{qty}</output>
                  <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} className="w-11 h-12 flex items-center justify-center text-slate-600 hover:text-[#ab0310] cursor-pointer" aria-label="Mehr"><Plus className="w-4 h-4" /></button>
                </div>
                <button
                  onClick={addAllToCart}
                  className="flex-1 bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold text-base h-12 px-5 rounded-full shadow-lg shadow-[#ab0310]/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                >
                  <ShoppingBag className="w-5 h-5" /> In den Warenkorb
                </button>
              </div>
              <p className="text-sm text-slate-500 mt-3">Sie bezahlen nicht sofort: Sie senden eine Anfrage und erhalten ein unverbindliches Angebot per E-Mail.</p>
              <button
                onClick={() => onOpenCallback(`Produktanfrage: ${product.name}`)}
                className="mt-2 py-2.5 text-sm font-semibold text-[#ab0310] hover:text-[#86020c] inline-flex items-center gap-1.5 cursor-pointer"
              >
                Frage zum Produkt? Wir beraten Sie gerne <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <ul className="flex flex-wrap gap-x-5 gap-y-3 mt-5 text-sm text-slate-600">
              <li className="flex items-center gap-2"><Truck className="w-4 h-4 text-[#ab0310]" /> Angebot per E-Mail</li>
              <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-[#ab0310]" /> Volle Herstellergarantie</li>
              <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#ab0310]" /> Beratung aus Reichraming</li>
            </ul>
          </div>
        </section>
      </div>

      {/* Sprungmarken */}
      {anchors.length > 1 && (
        <nav aria-label="Abschnitte" style={{ top: headerH }} className="sticky z-30 mt-12 bg-white/90 backdrop-blur-xl border-y border-black/5 transition-[top] duration-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto py-2">
            {anchors.map((a) => (
              <a key={a.id} href={`#${a.id}`} className="whitespace-nowrap px-4 py-2 rounded-full text-[15px] font-medium text-slate-700 hover:text-[#ab0310] hover:bg-black/[.04]">{a.label}</a>
            ))}
          </div>
        </nav>
      )}

      {/* Überblick */}
      {(features.length > 0 || product.description?.trim()) && (
        <section id="ueberblick" className="scroll-mt-40 py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#111216] mb-8">Das Wichtigste auf einen Blick</h2>
            {features.length > 0 && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
                {features.slice(0, 8).map((f, i) => (
                  <li key={i} className="rounded-3xl border border-black/[.07] bg-slate-50 p-5 flex gap-3 text-[15px] text-slate-700 leading-snug">
                    <span className="shrink-0 w-8 h-8 rounded-full bg-[#ab0310]/[.08] text-[#ab0310] flex items-center justify-center"><Check className="w-4 h-4" /></span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            )}
            {product.description?.trim() && (
              <ProductDescription text={product.description} className="max-w-[72ch] text-base sm:text-lg text-slate-700 leading-relaxed" />
            )}
          </div>
        </section>
      )}

      {/* Technische Daten */}
      {showSpecs && (
        <section id="daten" className="scroll-mt-40 py-16 sm:py-20 bg-slate-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#111216] mb-8">Technische Daten</h2>
            <dl className="rounded-3xl bg-white border border-black/[.07] divide-y divide-black/[.06] overflow-hidden">
              {specItems.map((spec, i) => (
                <div key={i} className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-5 sm:px-6 py-4">
                  <dt className="text-sm font-semibold text-slate-500">{spec.label}</dt>
                  <dd className="sm:col-span-2 text-[15px] text-[#111216]">{spec.val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* Alternativen */}
      {related.length > 0 && (
        <section id="alternativen" className="scroll-mt-40 py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#111216]">Weitere Produkte aus {catName}</h2>
              <a href={`/kategorie/${catId}/`} onClick={goCat} className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#ab0310] cursor-pointer">Alle ansehen <ArrowRight className="w-4 h-4" /></a>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {related.map((p) => {
                const img = !!p.image && (p.image.startsWith("http") || p.image.startsWith("data:"));
                return (
                  <a
                    key={p.id}
                    href={`/produkt/${productSlug(p)}/`}
                    onClick={(e) => { e.preventDefault(); onOpenProduct(p); }}
                    className="group rounded-3xl border border-black/[.07] bg-white p-3 hover:shadow-[0_20px_50px_-30px_rgba(17,18,22,.45)] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col"
                  >
                    <div className="aspect-square rounded-2xl bg-[radial-gradient(70%_70%_at_50%_45%,#fff_0%,#f1f2f4_100%)] flex items-center justify-center p-4 mb-3 overflow-hidden">
                      {img ? (
                        <img src={p.image} alt={p.imageAlt || p.name} className="max-h-full max-w-full object-contain mix-blend-multiply brightness-[1.03] group-hover:scale-105 transition-transform" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-20 h-20"><CameraSvg type={svgType(p.image || "bullet")} isNightVision={false} className="w-full h-full" /></div>
                      )}
                    </div>
                    <span className="text-[15px] font-medium text-[#111216] leading-snug line-clamp-2 group-hover:text-[#ab0310] transition-colors px-1">{p.name}</span>
                    <span className="font-display text-lg font-semibold text-[#111216] mt-1 px-1">{formatPrice(p.price)} €</span>
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Beratung */}
      <section id="beratung" className="scroll-mt-40 glow-dark text-white py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-2xl sm:text-4xl font-semibold">Unsicher, ob {product.name} passt?</h2>
          <p className="text-white/70 text-lg mt-4 max-w-2xl mx-auto">Wir beraten Sie persönlich aus Reichraming, auf Wunsch mit Montage und Einrichtung vor Ort.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
            <button onClick={() => onOpenCallback(`Beratung zu: ${product.name}`)} className="bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold px-7 py-3.5 rounded-full shadow-lg shadow-[#ab0310]/30 inline-flex items-center justify-center gap-2 cursor-pointer">
              <PhoneCall className="w-4 h-4" /> Rückruf anfordern
            </button>
            <a href="tel:+43725521100" className="glass-chip hover:bg-white/20 text-white font-semibold px-7 py-3.5 rounded-full inline-flex items-center justify-center gap-2">
              +43 7255 211 00
            </a>
          </div>
          <a href={`/kategorie/${catId}/`} onClick={goCat} className="inline-flex items-center gap-2 py-2.5 text-white/70 hover:text-white text-sm font-medium mt-8 cursor-pointer">
            <ArrowLeft className="w-4 h-4" /> Zurück zu {catName}
          </a>
        </div>
      </section>

      {/* Mobile Kaufleiste */}
      <div className={`lg:hidden fixed inset-x-0 bottom-0 z-[60] bg-white/95 backdrop-blur-xl shadow-[0_-10px_30px_-20px_rgba(0,0,0,.4)] border-t border-black/5 px-4 py-3 flex items-center gap-3 transition-transform duration-300 ${showBar ? "translate-y-0" : "translate-y-full"}`} aria-hidden={!showBar}>
        <div className="min-w-0 flex-1">
          <div className="text-sm text-slate-600 truncate">{product.name}</div>
          <div className="font-display font-semibold text-[#111216]">{formatPrice(product.price)} €</div>
        </div>
        <button tabIndex={showBar ? 0 : -1} onClick={addAllToCart} className="bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold px-5 h-11 rounded-full inline-flex items-center gap-2 cursor-pointer">
          <ShoppingBag className="w-4 h-4" /> In den Warenkorb
        </button>
      </div>
    </div>
  );
}
