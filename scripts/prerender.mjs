// Post-Build Prerendering (nur Meta/Head, kein Browser nötig).
// Erzeugt für jede echte URL – inkl. jeder Produkt-Detailseite – eine eigene
// statische HTML-Datei mit passendem <title>, <meta description>, Canonical,
// OG- und (bei Produkten) Product-/BreadcrumbList-JSON-LD.
// Zusätzlich wird eine vollständige sitemap.xml (inkl. aller Produkte + <lastmod>)
// erzeugt. Werte kommen aus Firestore (shop_data/main_config: products + pageSeo)
// bzw. den Standard-Vorgaben. Robust: bricht den Build nie ab (immer exit 0).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
function extractArticleFaqSchema(markdown) {
  const startIdx = markdown.search(/^## +(FAQ|Häufige Fragen)/m);
  if (startIdx === -1) return null;
  const afterHeading = markdown.indexOf('\n', startIdx) + 1;
  const nextH2 = markdown.indexOf('\n## ', afterHeading);
  const faqContent = nextH2 === -1 ? markdown.slice(afterHeading) : markdown.slice(afterHeading, nextH2);
  const qaParts = faqContent.split(/\n### /).slice(1);
  const questions = [];
  for (const part of qaParts) {
    const [questionLine, ...answerParts] = part.split('\n\n');
    const question = questionLine.trim();
    if (!question) continue;
    const answer = answerParts.join(' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*([^*]*)\*\*/g, '$1').replace(/\*([^*]*)\*/g, '$1').replace(/^- /gm, '• ').replace(/\n+/g, ' ').trim();
    if (question && answer) questions.push({ question, answer });
  }
  if (questions.length === 0) return null;
  return { '@context': 'https://schema.org/', '@type': 'FAQPage', mainEntity: questions.map(qa => ({ '@type': 'Question', name: qa.question, acceptedAnswer: { '@type': 'Answer', text: qa.answer } })) };
}

const DIST = "dist";
const SITE = "https://it-market.at";
const PROJECT = "gen-lang-client-0171145532";
const DB = "default";
const TODAY = new Date().toISOString().slice(0, 10);

// Statische/kategorie-Routen (Admin-Werte überschreiben Titel/Description, falls vorhanden)
const routes = [
  { path: "/", title: "IT-MARKET — Sicherheit, Netzwerk & IT-Hardware | it-market.at", description: "IT-MARKET: Premium IP-Kameras, Netzwerktechnik, NAS-Systeme, Hotspot-Lösungen, PC-Hardware & Smart-Home. Angebot per E-Mail anfordern.", home: true, priority: "1.0" },
  { path: "/blog", title: "Blog: Ratgeber zu Kameras, WLAN & NAS | IT-MARKET", description: "Praxisnahe Ratgeber zu IP-Kameras, Netzwerk, NAS, Smart-Home & IT-Sicherheit. Tipps, Vergleiche und Anleitungen von IT-MARKET.", priority: "0.8" },
  { path: "/kategorie/kameras", title: "IP-Kameras kaufen & Angebot anfordern | IT-MARKET", description: "4K IP-Überwachungskameras mit KI-Erkennung für innen & außen. Unverbindliches Angebot per E-Mail bei IT-MARKET anfordern.", priority: "0.9" },
  { path: "/kategorie/netzwerke", title: "Netzwerktechnik & PoE-Switches | IT-MARKET", description: "Professionelle PoE-Switches, Router & Access Points. Unverbindliches Angebot per E-Mail bei IT-MARKET anfordern.", priority: "0.9" },
  { path: "/kategorie/hotspot", title: "Hotspot & Wireless-Lösungen | IT-MARKET", description: "Professionelle WLAN-Hotspots, Outdoor-Funk für Freizeitparks & Lagerhallen sowie Richtfunk zur Standortvernetzung. Kostenlose Beratung bei IT-MARKET.", priority: "0.9" },
  { path: "/kategorie/nas", title: "NAS-Systeme & Netzwerkspeicher | IT-MARKET", description: "NAS-Systeme für sichere lokale Speicherung & Backups. Unverbindliches Angebot per E-Mail bei IT-MARKET anfordern.", priority: "0.9" },
  { path: "/kategorie/pc-hardware", title: "PC- & Server-Hardware | IT-MARKET", description: "Profi-Mainboards, Workstation-Komponenten & Server-Hardware. Unverbindliches Angebot per E-Mail bei IT-MARKET anfordern.", priority: "0.9" },
  { path: "/kategorie/smarthome", title: "Smart-Home & Alarmanlagen | IT-MARKET", description: "Smarte Sensoren, Alarmanlagen & Türschlösser. Unverbindliches Angebot per E-Mail bei IT-MARKET anfordern.", priority: "0.9" },
  { path: "/pc-service", title: "PC- & Laptop-Reparatur Steyr & Steyr-Land | IT-MARKET", description: "PC- und Laptop-Reparatur in Steyr & Steyr-Land: Windows neu installieren, Datenrettung, Microsoft 365 – Festpreise, vor Ort oder per Fernwartung.", priority: "0.9" },
  { path: "/kontakt", title: "Kontakt & Beratung | IT-MARKET", description: "Kontaktieren Sie IT-MARKET für eine kostenlose, unverbindliche Beratung zu Sicherheit, Netzwerk & IT-Hardware.", priority: "0.6" },
  { path: "/ueber-uns", title: "Über uns | IT-MARKET", description: "IT-MARKET: Ihr Partner für IP-Kameras, Netzwerk, NAS, Hotspot & Smart-Home aus der Region.", priority: "0.5" },
  { path: "/impressum", title: "Impressum | IT-MARKET", description: "Impressum und Anbieterkennzeichnung von IT-MARKET (it-market.at).", priority: "0.3" },
  { path: "/datenschutz", title: "Datenschutz | IT-MARKET", description: "Datenschutzerklärung von IT-MARKET (it-market.at).", priority: "0.3" },
];

const CATEGORY_NAMES = {
  "pc-hardware": "PC-Hardware", "netzwerke": "Netzwerke", "hotspot": "Hotspot & Wireless-Lösungen",
  "nas": "NAS-Systeme", "kameras": "IP-Kameras", "smarthome": "Smart-Home",
};

// Fallback-Produktbilder je Kategorie (Merchant-Listings verlangen ein image).
const CATEGORY_IMAGES = {
  "pc-hardware": "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?q=80&w=800&auto=format&fit=crop",
  "netzwerke": "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?q=80&w=800&auto=format&fit=crop",
  "hotspot": "https://images.unsplash.com/photo-1563770660941-20978e870e26?q=80&w=800&auto=format&fit=crop",
  "nas": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=800&auto=format&fit=crop",
  "kameras": "https://images.unsplash.com/photo-1557597774-9d273605dfa9?q=80&w=800&auto=format&fit=crop",
  "smarthome": "https://images.unsplash.com/photo-1558002038-1055907df827?q=80&w=800&auto=format&fit=crop",
};
const DEFAULT_PRODUCT_IMAGE = "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?q=80&w=800&auto=format&fit=crop";


// Echtes <lastmod>: gültiges ISO-/Datums-Feld -> Datumsteil, sonst Build-Datum (TODAY).
function toLastmod(value) {
  const s = String(value || "").trim();
  if (!s) return TODAY;
  const t = new Date(s).getTime();
  if (isNaN(t)) return TODAY;
  return new Date(t).toISOString().slice(0, 10);
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const descHasHtml = (s) => /<\/?[a-z][a-z0-9]*(\s[^>]*)?>/i.test(String(s || ""));
const stripTags = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const xmlEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---- Slug-Logik: MUSS identisch zu src/lib/slug.ts sein ----
const COMBINING = new RegExp("[\\u0300-\\u036f]", "g");
function slugify(input) {
  const s = (input || "").toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(COMBINING, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
  return s || "produkt";
}
function productSlug(p) {
  if (p.slug && String(p.slug).trim()) return slugify(p.slug);
  return slugify(p.name || "");
}
function blogSlug(p) {
  if (p.slug && String(p.slug).trim()) return slugify(p.slug);
  return slugify(p.title || "");
}
// Öffentlich sichtbar: veröffentlicht UND geplanter Zeitpunkt (publishAt) erreicht.
function isBlogLive(post, now = Date.now()) {
  if (!post.isPublished) return false;
  if (post.publishAt && String(post.publishAt).trim()) {
    const t = new Date(post.publishAt).getTime();
    if (!isNaN(t) && t > now) return false;
  }
  return true;
}

// Deutsches Anzeigedatum ("18. Juli 2026") oder ISO -> ISO-Datum "2026-07-18" (sonst "").
const MONTHS_DE = { januar: 1, februar: 2, "märz": 3, maerz: 3, april: 4, mai: 5, juni: 6, juli: 7, august: 8, september: 9, oktober: 10, november: 11, dezember: 12 };
function toIsoDate(post) {
  const dp = String(post.datePublished || "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(dp)) return dp.slice(0, 10);
  const d = String(post.date || "").trim();
  const iso = d.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const m = d.match(/(\d{1,2})\.?\s+([A-Za-zäöüÄÖÜ]+)\s+(\d{4})/);
  if (m) {
    const mo = MONTHS_DE[m[2].toLowerCase()];
    if (mo) return `${m[3]}-${String(mo).padStart(2, "0")}-${String(m[1]).padStart(2, "0")}`;
  }
  return "";
}
function categoryIdFromName(category) {
  const n = (category || "").toLowerCase().replace(/[\s_-]+/g, "");
  if (n.includes("hardware") || n.includes("pc")) return "pc-hardware";
  if (n.includes("netzwerk")) return "netzwerke";
  if (n.includes("hotspot")) return "hotspot";
  if (n.includes("nas")) return "nas";
  if (n.includes("kamera") || n.includes("ip")) return "kameras";
  if (n.includes("smart")) return "smarthome";
  return "pc-hardware";
}

// ---- Firestore-REST-Feld-Helfer ----
const fval = (f) => {
  if (!f) return undefined;
  if (f.stringValue !== undefined) return f.stringValue;
  if (f.integerValue !== undefined) return Number(f.integerValue);
  if (f.doubleValue !== undefined) return f.doubleValue;
  if (f.booleanValue !== undefined) return f.booleanValue;
  return undefined;
};

// Rekursiver Konverter: Firestore-REST-Wert -> einfaches JS-Objekt (inkl. map/array).
const fvalDeep = (v) => {
  if (v == null) return undefined;
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.nullValue !== undefined) return null;
  if (v.timestampValue !== undefined) return v.timestampValue;
  if (v.arrayValue !== undefined) return (v.arrayValue.values || []).map(fvalDeep);
  if (v.mapValue !== undefined) {
    const o = {};
    const f = v.mapValue.fields || {};
    for (const k of Object.keys(f)) o[k] = fvalDeep(f[k]);
    return o;
  }
  return undefined;
};

async function fetchMainConfig() {
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/${DB}/documents/shop_data/main_config`;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(t);
    if (!res.ok) return { pageSeo: {}, products: [], blogPosts: [] };
    const doc = await res.json();

    // pageSeo
    const seoMap = doc?.fields?.pageSeo?.mapValue?.fields || {};
    const pageSeo = {};
    for (const key of Object.keys(seoMap)) {
      const f = seoMap[key]?.mapValue?.fields || {};
      pageSeo[key] = { title: f.title?.stringValue || "", description: f.description?.stringValue || "", keywords: f.keywords?.stringValue || "" };
    }

    // products
    const arr = doc?.fields?.products?.arrayValue?.values || [];
    const products = arr.map((v) => {
      const f = v?.mapValue?.fields || {};
      return {
        id: fval(f.id),
        name: fval(f.name) || "",
        slug: fval(f.slug),
        price: fval(f.price),
        image: fval(f.image) || "",
        description: fval(f.description) || "",
        metaDescription: fval(f.metaDescription) || "",
        seoTitle: fval(f.seoTitle) || "",
        category: fval(f.category) || "",
        inStock: fval(f.inStock) !== false,
        supplierAvailable: fval(f.supplierAvailable) === true,
        updatedAt: fval(f.updatedAt) || "",
        // Fuer die Markdown-Fassungen (KI-Agenten)
        brand: fval(f.brand) || "",
        shortDescription: fval(f.shortDescription) || "",
        isBestseller: fval(f.isBestseller) === true,
        features: (f.features?.arrayValue?.values || []).map((x) => x.stringValue).filter(Boolean),
      };
    }).filter((p) => p.name);

    // blogPosts
    const blogArr = doc?.fields?.blogPosts?.arrayValue?.values || [];
    const blogPosts = blogArr.map((v) => {
      const f = v?.mapValue?.fields || {};
      const tags = (f.tags?.arrayValue?.values || []).map((x) => x.stringValue).filter(Boolean);
      return {
        id: fval(f.id),
        title: fval(f.title) || "",
        slug: fval(f.slug),
        excerpt: fval(f.excerpt) || "",
        content: fval(f.content) || "",
        category: fval(f.category) || "",
        author: fval(f.author) || "",
        date: fval(f.date) || "",
        datePublished: fval(f.datePublished) || "",
        image: fval(f.image) || "",
        seoTitle: fval(f.seoTitle) || "",
        metaDescription: fval(f.metaDescription) || "",
        isPublished: fval(f.isPublished) === true,
        publishAt: fval(f.publishAt) || "",
        tags,
      };
    }).filter((p) => p.title);

    // Vollständiger Seed für das ausgelieferte HTML: damit die App Produkte,
    // Kategorien & SEO sofort rendern kann, auch bevor/ohne dass Firestore lädt
    // (behebt Soft-404, da Googlebot nicht auf Firestore warten muss).
    const seed = {
      products: (doc?.fields?.products?.arrayValue?.values || [])
        .map(fvalDeep)
        .filter((p) => p && p.name)
        // Große Base64-Bilder (data:) nicht in den Seed packen – sie würden jede Seite
        // massiv aufblähen. http-URLs bleiben; data:-Bilder lädt der Client aus Firestore nach.
        .map((p) => (typeof p.image === "string" && p.image.startsWith("data:") ? { ...p, image: "" } : p))
        // Interne Felder nicht in den Seitenquelltext schreiben (Artikelnummer, Lieferanten-Link, Preis-Datum).
        .map(({ articleNumber, supplierUrl, priceUpdatedAt, ...p }) => p),
      categories: (doc?.fields?.categories?.arrayValue?.values || []).map(fvalDeep).filter(Boolean),
      pageSeo,
      heroImages: fvalDeep(doc?.fields?.heroImages) || {},
      homeSeo: fvalDeep(doc?.fields?.homeSeo) || {},
      // Service-Preisliste (PC-Service-Seite, PC-Hardware) – nur öffentliche Felder
      serviceOptions: ((fvalDeep(doc?.fields?.configuratorData) || {}).serviceOptions || [])
        .filter((o) => o && o.name)
        .map((o) => ({ id: String(o.id || o.name), name: String(o.name), price: Number(o.price) || 0, spec: String(o.spec || "") })),
      // Vollständige Blogartikel (inkl. content) – pro Seite wird daraus der passende
      // Ausschnitt eingebettet (Artikelseite: dieser Artikel; Übersicht/Home: Teaser).
      blogPostsFull: (doc?.fields?.blogPosts?.arrayValue?.values || [])
        .map(fvalDeep)
        .filter((p) => p && p.title)
        .map((p) => (typeof p.image === "string" && p.image.startsWith("data:") ? { ...p, image: "" } : p)),
    };

    return { pageSeo, products, blogPosts, seed };
  } catch (e) {
    console.warn("Prerender: main_config aus Firestore nicht ladbar (nutze Standardwerte):", (e && e.message) || e);
    return { pageSeo: {}, products: [], blogPosts: [], seed: null };
  }
}

function productLdJson(p, canonical) {
  const brand = (p.name || "").trim().split(/\s+/)[0] || "IT-MARKET";
  const ld = {
    "@context": "https://schema.org/", "@type": "Product",
    name: p.name,
    description: p.metaDescription || stripTags(p.description),
    sku: p.id || productSlug(p),
    brand: { "@type": "Brand", name: brand },
    category: p.category,
    offers: {
      "@type": "Offer", url: canonical, priceCurrency: "EUR",
      price: Number(p.price || 0).toFixed(2),
      itemCondition: "https://schema.org/NewCondition",
      availability: p.inStock && p.supplierAvailable ? "https://schema.org/InStock" : p.inStock ? "https://schema.org/BackOrder" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: "IT-MARKET" },
    },
  };
  // image ist Pflicht für Merchant-Listings – ohne eigenes Produktbild das Kategoriebild nutzen.
  const img = p.image || "";
  const catId = categoryIdFromName(p.category);
  ld.image = [(img.startsWith("http") || img.startsWith("data:")) ? img : (CATEGORY_IMAGES[catId] || DEFAULT_PRODUCT_IMAGE)];
  return ld;
}

function breadcrumbLdJson(p) {
  const catId = categoryIdFromName(p.category);
  const catName = CATEGORY_NAMES[catId] || p.category;
  return {
    "@context": "https://schema.org/", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startseite", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: catName, item: `${SITE}/kategorie/${catId}/` },
      { "@type": "ListItem", position: 3, name: p.name },
    ],
  };
}

function blogPostLdJson(post, canonical) {
  const ld = {
    "@context": "https://schema.org/", "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription || post.excerpt || "",
    author: { "@type": "Person", name: post.author || "IT-MARKET Redaktion" },
    publisher: { "@type": "Organization", name: "IT-MARKET", logo: { "@type": "ImageObject", url: `${SITE}/favicon.svg` } },
    mainEntityOfPage: canonical,
    url: canonical,
  };
  const img = post.image || "";
  if (img.startsWith("http") || img.startsWith("data:")) ld.image = [img];
  const iso = toIsoDate(post);
  if (iso) { ld.datePublished = iso; ld.dateModified = iso; }
  return ld;
}

function blogBreadcrumbLdJson(post) {
  return {
    "@context": "https://schema.org/", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startseite", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog/` },
      { "@type": "ListItem", position: 3, name: post.title },
    ],
  };
}

function renderHtml(base, { title, description, canonical, keywords, jsonLd, bodyHtml, image, seedJson, mdUrl }) {
  const t = esc(title), d = esc(description);
  let html = base;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${t}</title>`);
  html = html.replace(/<meta\s+name="description"[\s\S]*?>/i, `<meta name="description" content="${d}" />`);
  html = html.replace(/<link\s+rel="canonical"[\s\S]*?>/i, `<link rel="canonical" href="${canonical}" />`);
  html = html.replace(/<meta\s+property="og:url"[\s\S]*?>/i, `<meta property="og:url" content="${canonical}" />`);
  html = html.replace(/<meta\s+property="og:title"[\s\S]*?>/i, `<meta property="og:title" content="${t}" />`);
  html = html.replace(/<meta\s+property="og:description"[\s\S]*?>/i, `<meta property="og:description" content="${d}" />`);
  html = html.replace(/<meta\s+name="twitter:title"[\s\S]*?>/i, `<meta name="twitter:title" content="${t}" />`);
  html = html.replace(/<meta\s+name="twitter:description"[\s\S]*?>/i, `<meta name="twitter:description" content="${d}" />`);
  // Social-Vorschaubild: bei Produkt/Artikel das jeweilige Bild, sonst bleibt das Standardbild.
  if (image && /^https?:\/\//.test(image)) {
    const img = esc(image);
    html = html.replace(/<meta\s+property="og:image"[\s\S]*?>/i, `<meta property="og:image" content="${img}" />`);
    html = html.replace(/<meta\s+name="twitter:image"[\s\S]*?>/i, `<meta name="twitter:image" content="${img}" />`);
  }
  if (keywords) {
    html = html.replace(/<meta\s+name="keywords"[\s\S]*?>/i, "");
    html = html.replace(/<\/head>/i, `  <meta name="keywords" content="${esc(keywords)}" />\n</head>`);
  }
  if (mdUrl) {
    html = html.replace(/<\/head>/i, `  <link rel="alternate" type="text/markdown" href="${mdUrl}" />\n</head>`);
  }
  if (jsonLd && jsonLd.length) {
    const blocks = jsonLd.map((o) => `  <script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n");
    html = html.replace(/<\/head>/i, `${blocks}\n</head>`);
  }
  // App-Seed einbetten: Produkte/Kategorien/SEO, damit React sofort rendern kann
  // (Soft-404-Fix). "<" wird escaped, damit das Skript nicht vorzeitig schließt.
  if (seedJson) {
    html = html.replace(/<\/head>/i, `  <script id="__APP_DATA__" type="application/json">${seedJson.replace(/</g, "\\u003c")}</script>\n</head>`);
  }
  // Body-Prerender: SEO-Inhalt in #root legen (React ersetzt ihn beim Laden via createRoot).
  if (bodyHtml) {
    const isSsr = bodyHtml.startsWith("<!--SSR-->");
    const inner = isSsr ? bodyHtml.slice("<!--SSR-->".length) : bodyHtml;
    // data-ssr: main.tsx übernimmt das Markup per hydrateRoot statt es neu aufzubauen.
    html = html.replace(/<div id="root">\s*<\/div>/i, () => `<div id="root"${isSsr ? " data-ssr" : ""}>${inner}</div>`);
  }
  return html;
}

// ---- Body-Prerender-Helfer (SEO-Inhalt für #root, browser-frei) ----
// Kopf- und Fußzeile im vorgerenderten HTML: Agenten und Crawler ohne JavaScript finden so
// Über uns, Kontakt, Impressum und Datenschutz auf jeder Seite.
const BIZ = {
  name: "IT-MARKET · IT-Service Rettenegger",
  street: "Sulzbachstraße 2", city: "4462 Reichraming", country: "Österreich",
  phone: "+43 7255 211 00", phoneHref: "+43725521100", email: "support@it-market.at",
  hours: "Mo – Fr 08:00 – 18:00 Uhr",
};
const SITE_NAV = `<header><nav aria-label="Hauptnavigation"><a href="/"><strong>IT-MARKET</strong></a> · ${Object.keys({
  kameras: 1, netzwerke: 1, nas: 1, hotspot: 1, smarthome: 1, "pc-hardware": 1 }).map((id) => `<a href="/kategorie/${id}/">${esc(CATEGORY_NAMES[id] || id)}</a>`).join(" · ")} · <a href="/blog/">Blog</a> · <a href="/pc-service/">PC-Service</a> · <a href="/ueber-uns/">Über uns</a> · <a href="/kontakt/">Kontakt</a></nav></header>`;
const SITE_FOOTER = `<footer><p><strong>${BIZ.name}</strong><br>${BIZ.street}, ${BIZ.city}, ${BIZ.country}<br>Telefon: <a href="tel:${BIZ.phoneHref}">${BIZ.phone}</a> · E-Mail: <a href="mailto:${BIZ.email}">${BIZ.email}</a><br>${BIZ.hours}</p><nav aria-label="Rechtliches"><a href="/ueber-uns/">Über uns</a> · <a href="/kontakt/">Kontakt</a> · <a href="/impressum/">Impressum</a> · <a href="/datenschutz/">Datenschutz</a></nav></footer>`;
const WRAP_OPEN = `<div style="max-width:64rem;margin:0 auto;padding:2rem 1rem;font-family:system-ui,Arial,sans-serif;line-height:1.6">${SITE_NAV}<main>`;
const WRAP_CLOSE = `</main>${SITE_FOOTER}</div>`;

// Inline-Markdown: **fett** und [Text](url|/relativ)
function inlineMd(s) {
  let h = esc(s || "");
  h = h.replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g, '<a href="$2">$1</a>');
  h = h.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  return h;
}

// Minimaler Markdown->HTML-Wandler (spiegelt die Blog-Anzeige: Überschriften, Listen,
// Tabellen, Bilder, fett, Links). Nur für den vorgerenderten SEO-Body.
function mdToHtml(raw) {
  if (!raw) return "";
  // Headings in eigene Blöcke isolieren (auch ohne doppelte Leerzeile)
  let processed = String(raw).replace(/\r\n/g, "\n");
  processed = processed.replace(/^(#{1,4}\s+.+)$/gm, "\n\n$1\n\n");
  const blocks = processed.split(/\n\n+/);
  const out = [];
  for (const block of blocks) {
    const t = block.trim();
    if (!t) continue;
    const img = t.match(/^!\[(.*?)\]\((https?:\/\/[^\s)]+)\)$/);
    if (img) { out.push(`<figure><img src="${esc(img[2])}" alt="${esc(img[1])}" loading="lazy" /></figure>`); continue; }
    const yt = t.match(/^https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/i);
    if (yt && !/\s/.test(t)) { out.push(`<figure><div style="position:relative;width:100%;padding-bottom:56.25%"><iframe src="https://www.youtube-nocookie.com/embed/${esc(yt[1])}" title="YouTube-Video" style="position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:1rem" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div></figure>`); continue; }
    const h = t.match(/^(#{1,4})\s+(.*)$/);
    if (h && !t.includes("\n")) { const lvl = Math.max(2, h[1].length); out.push(`<h${lvl}>${inlineMd(h[2])}</h${lvl}>`); continue; }
    const lines = t.split("\n").map((l) => l.trim()).filter(Boolean);
    const isTable = lines.length >= 2 && lines[0].includes("|") && /^\|?[\s:|-]*-[\s:|-]*\|?$/.test(lines[1]) && lines[1].includes("-");
    if (isTable) {
      const parseRow = (line) => { const c = line.split("|").map((x) => x.trim()); if (c.length && c[0] === "") c.shift(); if (c.length && c[c.length - 1] === "") c.pop(); return c; };
      const header = parseRow(lines[0]);
      const rows = lines.slice(2).map(parseRow);
      const thead = "<thead><tr>" + header.map((hh) => `<th>${inlineMd(hh)}</th>`).join("") + "</tr></thead>";
      const tbody = "<tbody>" + rows.map((r) => "<tr>" + r.map((c) => `<td>${inlineMd(c)}</td>`).join("") + "</tr>").join("") + "</tbody>";
      out.push(`<table>${thead}${tbody}</table>`);
      continue;
    }
    if (lines.every((l) => /^[-*]\s+/.test(l))) {
      out.push("<ul>" + lines.map((l) => `<li>${inlineMd(l.replace(/^[-*]\s+/, ""))}</li>`).join("") + "</ul>");
      continue;
    }
    out.push(`<p>${inlineMd(t)}</p>`);
  }
  return out.join("\n");
}

function productsInCategory(products, catId) {
  return products.filter((p) => categoryIdFromName(p.category) === catId);
}

// Produkte auf der Startseite: Bestseller, sonst die ersten acht.
function homeProducts(products) {
  const bs = products.filter((p) => p.isBestseller);
  return (bs.length ? bs : products).slice(0, 8);
}

// ItemList mit Product/Offer fuer die Startseite: Preise ohne JavaScript lesbar.
function homeOffersLd(products) {
  const items = homeProducts(products).filter((p) => Number(p.price) > 0);
  if (!items.length) return null;
  return {
    "@context": "https://schema.org", "@type": "ItemList", name: "Häufig gewählt bei IT-MARKET",
    itemListElement: items.map((p, i) => ({
      "@type": "ListItem", position: i + 1,
      item: {
        "@type": "Product", name: p.name, url: `${SITE}/produkt/${productSlug(p)}/`,
        ...(p.image && /^https?:\/\//.test(p.image) ? { image: p.image } : {}),
        ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}),
        offers: {
          "@type": "Offer", price: Number(p.price).toFixed(2), priceCurrency: "EUR",
          availability: p.inStock === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
          url: `${SITE}/produkt/${productSlug(p)}/`, seller: { "@id": `${SITE}/#localbusiness` },
        },
      },
    })),
  };
}

function homeBody(products, blogPosts, homeH1) {
  const cats = Object.keys(CATEGORY_NAMES).map((id) => `<li><a href="/kategorie/${id}/">${esc(CATEGORY_NAMES[id])}</a></li>`).join("");
  const prods = homeProducts(products).map((p) => `<li><a href="/produkt/${productSlug(p)}/">${esc(p.name)}</a>${Number(p.price) > 0 ? ` – ${Number(p.price).toFixed(2).replace(".", ",")} € inkl. MwSt.` : ""}</li>`).join("");
  const posts = (blogPosts || []).filter((b) => isBlogLive(b)).slice(0, 5).map((b) => `<li><a href="/blog/${blogSlug(b)}/">${esc(b.title)}</a></li>`).join("");
  return `${WRAP_OPEN}
    <h1>${esc(homeH1 && homeH1.trim() ? homeH1 : "Sicherheitskameras, Netzwerk- & IT-Hardware – IT-MARKET Österreich")}</h1>
    <p>Premium IP-Kameras, Netzwerktechnik, NAS-Systeme, Hotspot- &amp; Wireless-Lösungen, PC-Hardware und Smart-Home. Stellen Sie Ihre Wunschprodukte zusammen und fordern Sie ein unverbindliches Angebot per E-Mail an.</p>
    <h2>Produktkategorien</h2>
    <ul>${cats}</ul>
    ${prods ? `<h2>Beliebte Produkte</h2><ul>${prods}</ul>` : ""}
    ${posts ? `<h2>Ratgeber &amp; Magazin</h2><ul>${posts}</ul>` : ""}
  ${WRAP_CLOSE}`;
}

function categoryBody(catId, description, products, h1, subtitle) {
  const name = CATEGORY_NAMES[catId] || catId;
  const list = productsInCategory(products, catId).map((p) => `<li><a href="/produkt/${productSlug(p)}/">${esc(p.name)}</a></li>`).join("");
  return `${WRAP_OPEN}
    <nav><a href="/">Startseite</a> / <span>${esc(name)}</span></nav>
    <h1>${esc(h1 && h1.trim() ? h1 : name)}</h1>
    <p>${esc((subtitle && subtitle.trim()) ? subtitle : (description || ""))}</p>
    ${list ? `<h2>Produkte</h2><ul>${list}</ul>` : "<p>Produkte auf Anfrage.</p>"}
  ${WRAP_CLOSE}`;
}

function productBody(p) {
  const catId = categoryIdFromName(p.category);
  const catName = CATEGORY_NAMES[catId] || p.category;
  const price = p.price != null && Number(p.price) > 0 ? `<p><strong>${Number(p.price).toFixed(2)} €</strong> inkl. MwSt. zzgl. Versand</p>` : "";
  return `${WRAP_OPEN}
    <nav><a href="/">Startseite</a> / <a href="/kategorie/${catId}/">${esc(catName)}</a> / <span>${esc(p.name)}</span></nav>
    <h1>${esc(p.name)}</h1>
    ${price}
    ${descHasHtml(p.description) ? `<div>${p.description}</div>` : `<p>${esc(p.description || p.metaDescription || "")}</p>`}
    <p><a href="/kategorie/${catId}/">Weitere Produkte aus ${esc(catName)}</a></p>
  ${WRAP_CLOSE}`;
}

function staticBody(path, title, description) {
  const h1 = esc(title.replace(/\s*\|.*$/, ""));
  const contact = `<p>${BIZ.street}<br>${BIZ.city}, ${BIZ.country}<br>Telefon: <a href="tel:${BIZ.phoneHref}">${BIZ.phone}</a><br>E-Mail: <a href="mailto:${BIZ.email}">${BIZ.email}</a><br>${BIZ.hours}</p>`;
  const extra = {
    "/pc-service": `<p>PC- und Laptop-Reparatur in Steyr und Steyr-Land: Aufrüstung, Datenrettung, E-Mail &amp; Microsoft 365 – vor Ort oder per Fernwartung.</p>${contact}`,
    "/kontakt": `${contact}<p>Kostenlose Erstberatung: telefonisch, per E-Mail oder über das Formular auf dieser Seite.</p>`,
    "/ueber-uns": `<p>IT-Service Rettenegger aus Reichraming (Bezirk Steyr-Land) betreut Privatkunden und kleine Betriebe: Videoüberwachung, WLAN &amp; Netzwerk, NAS, Smart Home, Hotspot-Lösungen und PC-Service – persönlich und vor Ort.</p>${contact}`,
    "/impressum": `<p>Anbieter: IT-Service Rettenegger (IT-MARKET)</p>${contact}`,
    "/datenschutz": `<p>Verantwortlich für die Datenverarbeitung: IT-Service Rettenegger, ${BIZ.street}, ${BIZ.city}. Kontakt: <a href="mailto:${BIZ.email}">${BIZ.email}</a>.</p>`,
  }[path] || "";
  return `${WRAP_OPEN}
    <nav><a href="/">Startseite</a> / <span>${h1}</span></nav>
    <h1>${h1}</h1>
    <p>${esc(description)}</p>
    ${extra}
  ${WRAP_CLOSE}`;
}

function blogIndexBody(blogPosts) {
  const list = (blogPosts || []).filter((b) => isBlogLive(b)).map((b) => `<li><a href="/blog/${blogSlug(b)}/">${esc(b.title)}</a></li>`).join("");
  return `${WRAP_OPEN}
    <h1>Ratgeber &amp; Technik-Magazin</h1>
    <p>Praxisnahe Ratgeber zu IP-Kameras, Netzwerk, NAS, Smart-Home &amp; IT-Sicherheit.</p>
    ${list ? `<ul>${list}</ul>` : ""}
  ${WRAP_CLOSE}`;
}

function blogPostBody(post) {
  return `${WRAP_OPEN}
    <nav><a href="/">Startseite</a> / <a href="/blog/">Ratgeber &amp; Magazin</a> / <span>${esc(post.title)}</span></nav>
    <article>
      <h1>${esc(post.title)}</h1>
      ${post.excerpt ? `<p>${esc(post.excerpt)}</p>` : ""}
      ${mdToHtml(post.content)}
    </article>
  ${WRAP_CLOSE}`;
}

// ---- Markdown-Fassungen fuer KI-Agenten (index.md neben index.html, plus /llms.txt) ----
const decodeEnt = (t) => String(t || "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
function htmlToMd(html) {
  if (!html) return "";
  let h = String(html).replace(/\r\n/g, "\n");
  if (!/<[a-z][\s\S]*>/i.test(h)) return h.trim(); // ist schon Text/Markdown
  h = h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "");
  h = h.replace(/<table[\s\S]*?<\/table>/gi, (tbl) => {
    const rows = [...tbl.matchAll(/<tr[\s\S]*?<\/tr>/gi)].map((r) => [...r[0].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => decodeEnt(c[1].replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim()));
    if (!rows.length) return "";
    const head = rows[0], body = rows.slice(1);
    return "\n\n| " + head.join(" | ") + " |\n|" + head.map(() => " --- ").join("|") + "|\n" + body.map((r) => "| " + r.join(" | ") + " |").join("\n") + "\n\n";
  });
  h = h.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, l, t) => `\n\n${"#".repeat(Math.max(2, Number(l)))} ${t.replace(/<[^>]+>/g, "").trim()}\n\n`);
  h = h.replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, u, t) => `[${t.replace(/<[^>]+>/g, "").trim()}](${u.startsWith("/") ? SITE + u : u})`);
  h = h.replace(/<(strong|b)>([\s\S]*?)<\/\1>/gi, "**$2**");
  h = h.replace(/<li[^>]*>/gi, "\n- ").replace(/<\/li>/gi, "");
  h = h.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|ul|ol|section)>/gi, "\n\n");
  h = decodeEnt(h.replace(/<[^>]+>/g, ""));
  return h.split("\n").map((l) => l.replace(/[ \t]+/g, " ").trimEnd()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
const mdPrice = (p) => (p.price != null && Number(p.price) > 0 ? `${Number(p.price).toFixed(2).replace(".", ",")} € inkl. MwSt.` : "Preis auf Anfrage");
const MD_CONTACT = `## Kontakt\n\n${BIZ.name}\n${BIZ.street}, ${BIZ.city}, ${BIZ.country}\nTelefon: ${BIZ.phone}\nE-Mail: ${BIZ.email}\nÖffnungszeiten: ${BIZ.hours}\n\nBestellung: Produkte in den Warenkorb legen und ein unverbindliches Angebot per E-Mail anfordern. Die Erstberatung ist kostenlos.`;
function writeMd(dir, title, url, parts) {
  const md = `# ${title}\n\nURL: ${url}\n\n${parts.filter(Boolean).join("\n\n")}\n\n${MD_CONTACT}\n`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.md"), md, "utf8");
}
const mdUrlFor = (canonical) => canonical + "index.md";

// ---- Server-Rendering der echten React-Seite (dist-ssr/entry-server.js) ----
// Ergebnis: Kopf, Hero, Produkte usw. stehen fertig gestaltet im HTML und erscheinen,
// sobald CSS und Schriften da sind – ohne auf JavaScript zu warten (Ladezeit/LCP).
// Der Browser übernimmt das Markup per hydrateRoot. Ohne Seed oder bei Fehlern bleibt
// der einfache SEO-Body.
let ssrRender = null;
try {
  ({ render: ssrRender } = await import(pathToFileURL(resolve("dist-ssr", "entry-server.js")).href));
} catch (e) {
  console.warn("Prerender: kein SSR-Bundle (" + e.message + "), nutze einfachen Body.");
}
let ssrCount = 0;

// Kritisches CSS: Die Regeln, die der sichtbare Seitenteil braucht, stehen direkt im HTML,
// die vollständige CSS-Datei lädt nicht blockierend nach. Spart eine Anfrage vor der
// ersten Anzeige (wichtig bei langsamen Mobilverbindungen).
let beasties = null;
try {
  const { default: Beasties } = await import("beasties");
  beasties = new Beasties({ path: DIST, publicPath: "/", preload: "swap", pruneSource: false, inlineFonts: false, preloadFonts: false, fonts: false, compress: true, logLevel: "warn", reduceInlineStyles: false });
} catch (e) {
  console.warn("Prerender: beasties nicht verfügbar (" + e.message + ").");
}
async function critical(html) {
  if (!beasties || !/ data-ssr/.test(html)) return html;
  try { return await beasties.process(html); } catch (e) { console.warn("Prerender: kritisches CSS fehlgeschlagen: " + e.message); return html; }
}
async function withSsr(path, seedJson, fallback) {
  if (!ssrRender || !seedJson) return fallback;
  const warn = console.warn, err = console.error;
  console.warn = console.error = () => {};
  try {
    const html = await ssrRender(path, JSON.parse(seedJson));
    if (html && html.length > 500) { ssrCount++; return "<!--SSR-->" + html; }
  } catch (e) {
    err.call(console, `Prerender: SSR für ${path} fehlgeschlagen: ${e.message}`);
  } finally {
    console.warn = warn; console.error = err;
  }
  return fallback;
}

try {
  const base = readFileSync(join(DIST, "index.html"), "utf8");
  // Die statische Shop-FAQ (FAQPage) im Template gehört nur zur Startseite, wo sie sichtbar ist.
  // Auf anderen Seiten wäre sie unsichtbar bzw. ein zweites FAQPage neben der seiteneigenen FAQ.
  const baseNoFaq = base.replace(/\s*<script type="application\/ld\+json">\s*\{\s*"@context":\s*"https:\/\/schema\.org",\s*"@type":\s*"FAQPage"[\s\S]*?<\/script>/, "");
  if (baseNoFaq === base) console.warn("Prerender: statische FAQPage im Template nicht gefunden");
  const { pageSeo, products, blogPosts, seed } = await fetchMainConfig();
  // Seed pro Seite schlank halten: gemeinsame Daten (Kategorien/SEO/Hero) überall,
  // Produkte nur die auf der Seite gezeigten (Kategorie bzw. Bestseller).
  const seedCommon = seed ? { categories: seed.categories, pageSeo: seed.pageSeo, heroImages: seed.heroImages, homeSeo: seed.homeSeo, serviceOptions: seed.serviceOptions } : null;
  const serviceOptions = (seed && seed.serviceOptions) || [];
  const seedProducts = seed ? seed.products : [];
  const homeSeo = (seed && seed.homeSeo) || {};
  const liveCatById = (catId) => (seed ? seed.categories.find((c) => categoryIdFromName(c.name) === catId) : null);
  const seedByCat = (catId) => seedProducts.filter((sp) => categoryIdFromName(sp.category) === catId);
  // Blog: volle Artikel (fuer Artikelseiten) und Teaser ohne content (fuer Uebersicht/Home).
  const seedBlogFull = seed ? seed.blogPostsFull : [];
  const blogTeasers = seedBlogFull.filter((b) => isBlogLive(b)).map(({ content, ...rest }) => rest);
  const blogSeedFor = (slug) => { const p = seedBlogFull.find((b) => blogSlug(b) === slug); return p ? [p] : []; };
  const makeSeedJson = (productSubset, blogSubset) => (seedCommon ? JSON.stringify({ products: productSubset || [], blogPosts: blogSubset || [], ...seedCommon }) : null);
  let count = 0;

  // 1) Statische + Kategorie-Seiten
  for (const r of routes) {
    const override = pageSeo[r.path] || {};
    const canonical = SITE + (r.home ? "/" : r.path + "/");
    const catId = r.path.startsWith("/kategorie/") ? r.path.slice("/kategorie/".length) : null;
    const liveCat = catId ? liveCatById(catId) : null;
    // Vorrang: Admin-Feld (homeSeo/Kategorie) > SEO-Manager (override) > Default.
    let title = override.title || r.title;
    let description = override.description || r.description;
    if (r.home) {
      title = (homeSeo.seoTitle && homeSeo.seoTitle.trim()) || title;
      description = (homeSeo.metaDescription && homeSeo.metaDescription.trim()) || description;
    } else if (liveCat) {
      title = (liveCat.seoTitle && liveCat.seoTitle.trim()) || title;
      description = (liveCat.metaDescription && liveCat.metaDescription.trim()) || description;
    }
    // Body-Prerender: Home, Blog-Übersicht und Kategorien bekommen SEO-Inhalt.
    let bodyHtml = "";
    if (r.home) bodyHtml = homeBody(products, blogPosts, homeSeo.h1);
    else if (r.path === "/blog") bodyHtml = blogIndexBody(blogPosts);
    else if (catId) bodyHtml = categoryBody(catId, description, products, liveCat && liveCat.h1, liveCat && liveCat.subtitle);
    else bodyHtml = staticBody(r.path, title, description);
    let pageSeed;
    if (r.home) { const bs = seedProducts.filter((p) => p.isBestseller); pageSeed = bs.length ? bs : seedProducts.slice(0, 8); }
    else if (r.path.startsWith("/kategorie/")) pageSeed = seedByCat(r.path.slice("/kategorie/".length));
    else pageSeed = [];
    // Blog-Teaser nur dort einbetten, wo Artikel gezeigt werden (Home + Uebersicht).
    const pageBlog = (r.home || r.path === "/blog") ? blogTeasers : [];
    const html = renderHtml(r.home ? base : baseNoFaq, {
      title, description, canonical,
      keywords: (liveCat && liveCat.keywords && liveCat.keywords.trim()) || override.keywords || "",
      bodyHtml: await withSsr(r.home ? "/" : r.path + "/", makeSeedJson(pageSeed, pageBlog), bodyHtml),
      jsonLd: r.home ? [homeOffersLd(products)].filter(Boolean) : undefined,
      seedJson: makeSeedJson(pageSeed, pageBlog),
      mdUrl: mdUrlFor(canonical),
    });
    {
      const dir = r.home ? DIST : join(DIST, r.path);
      const h1 = r.home ? ((homeSeo.h1 && homeSeo.h1.trim()) || "IT-MARKET – Videoüberwachung, WLAN, NAS & Smart Home aus Reichraming") : title.replace(/\s*\|.*$/, "");
      const parts = [description];
      if (r.home) {
        parts.push("## Produktkategorien\n\n" + Object.keys(CATEGORY_NAMES).map((id) => `- [${CATEGORY_NAMES[id]}](${SITE}/kategorie/${id}/)`).join("\n"));
        const bs = products.filter((p) => p.isBestseller).slice(0, 10);
        if (bs.length) parts.push("## Häufig gewählt\n\n" + bs.map((p) => `- [${p.name}](${SITE}/produkt/${productSlug(p)}/) – ${mdPrice(p)}`).join("\n"));
        const posts = (blogPosts || []).filter((b) => isBlogLive(b)).slice(0, 8);
        if (posts.length) parts.push("## Ratgeber\n\n" + posts.map((b) => `- [${b.title}](${SITE}/blog/${blogSlug(b)}/)`).join("\n"));
      } else if (catId) {
        const list = productsInCategory(products, catId);
        parts.push(list.length ? "## Produkte\n\n" + list.map((p) => `- [${p.name}](${SITE}/produkt/${productSlug(p)}/) – ${mdPrice(p)}`).join("\n") : "Produkte auf Anfrage.");
      } else if (r.path === "/pc-service") {
        if (serviceOptions.length) parts.push("## Leistungen & Preise\n\n" + serviceOptions.map((o) => `- **${o.name}**: ${o.price ? `${Number(o.price).toFixed(2).replace(".", ",")} €` : "auf Anfrage"}${o.spec ? ` – ${o.spec}` : ""}`).join("\n"));
        parts.push(`Vor Ort im Bezirk Steyr-Land und in Steyr, in der Werkstatt in Reichraming oder per Fernwartung. Anfrage: [Kontakt](${SITE}/kontakt/) · Telefon ${BIZ.phone}`);
      } else if (r.path === "/blog") {
        const posts = (blogPosts || []).filter((b) => isBlogLive(b));
        if (posts.length) parts.push(posts.map((b) => `- [${b.title}](${SITE}/blog/${blogSlug(b)}/)${b.excerpt ? ` – ${b.excerpt}` : ""}`).join("\n"));
      }
      writeMd(dir, h1, canonical, parts);
    }
    if (r.home) {
      writeFileSync(join(DIST, "index.html"), await critical(html), "utf8");
    } else {
      const outDir = join(DIST, r.path);
      mkdirSync(outDir, { recursive: true });
      writeFileSync(join(outDir, "index.html"), await critical(html), "utf8");
    }
    count++;
  }

  // 2) Produkt-Detailseiten
  const productUrls = [];
  for (const p of products) {
    const slug = productSlug(p);
    const path = `/produkt/${slug}`;
    const canonical = SITE + path + "/";
    // SEO-Manager-Überschreibung (analog zum Client in App.tsx) berücksichtigen.
    const override = pageSeo[path] || {};
    const title = override.title || p.seoTitle || `${p.name} kaufen & Angebot anfordern | IT-MARKET`;
    const description = override.description || p.metaDescription || `${p.name} bei IT-MARKET Österreich – ${stripTags(p.description).slice(0, 130)}`;
    const html = renderHtml(baseNoFaq, {
      title, description, canonical,
      keywords: override.keywords || "",
      jsonLd: [productLdJson(p, canonical), breadcrumbLdJson(p)],
      bodyHtml: await withSsr(path + "/", makeSeedJson(seedByCat(categoryIdFromName(p.category)), []), productBody(p)),
      image: p.image,
      seedJson: makeSeedJson(seedByCat(categoryIdFromName(p.category)), []),
      mdUrl: mdUrlFor(canonical),
    });
    {
      const catId = categoryIdFromName(p.category);
      const feats = Array.isArray(p.features) && p.features.length ? "## Merkmale\n\n" + p.features.map((f) => `- ${f}`).join("\n") : "";
      writeMd(join(DIST, path), p.name, canonical, [
        `**Preis:** ${mdPrice(p)}${p.brand ? `  \n**Marke:** ${p.brand}` : ""}  \n**Kategorie:** [${CATEGORY_NAMES[catId] || p.category}](${SITE}/kategorie/${catId}/)`,
        htmlToMd(p.shortDescription || ""),
        feats,
        "## Beschreibung\n\n" + htmlToMd(p.description || p.metaDescription || ""),
      ]);
    }
    const outDir = join(DIST, path);
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, "index.html"), await critical(html), "utf8");
    productUrls.push({ loc: canonical, priority: "0.8", lastmod: toLastmod(p.updatedAt) });
    count++;
  }

  // 2b) Blog-Artikel-Detailseiten (nur veröffentlichte + geplanter Zeitpunkt erreicht)
  const blogUrls = [];
  for (const post of blogPosts) {
    if (!isBlogLive(post)) continue;
    const slug = blogSlug(post);
    const path = `/blog/${slug}`;
    const canonical = SITE + path + "/";
    const override = pageSeo[path] || {};
    // Doppeltes Suffix vermeiden: Enthaelt der Basistitel bereits "| IT-MARKET",
    // kein weiteres "| IT-MARKET Ratgeber" anhaengen.
    const titleBase = override.title || post.seoTitle || post.title;
    const title = /\|\s*IT-MARKET/i.test(titleBase) ? titleBase : `${titleBase} | IT-MARKET Ratgeber`;
    const description = override.description || post.metaDescription || post.excerpt || "";
    const keywords = override.keywords || (post.tags || []).join(", ");
    const html = renderHtml(baseNoFaq, {
      title, description, canonical, keywords,
      jsonLd: [blogPostLdJson(post, canonical), blogBreadcrumbLdJson(post), extractArticleFaqSchema(post.content)].filter(Boolean),
      bodyHtml: await withSsr(path + "/", makeSeedJson([], blogSeedFor(slug)), blogPostBody(post)),
      image: post.image,
      seedJson: makeSeedJson([], blogSeedFor(slug)),
      mdUrl: mdUrlFor(canonical),
    });
    writeMd(join(DIST, path), post.title, canonical, [post.excerpt || "", htmlToMd(post.content || "")]);
    const outDir = join(DIST, path);
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, "index.html"), await critical(html), "utf8");
    blogUrls.push({ loc: canonical, priority: "0.7", lastmod: toIsoDate(post) || TODAY });
    count++;
  }

  // 3) Sitemap (statische + Kategorie- + Produkt- + Blog-URLs, mit lastmod)
  // Kategorie-lastmod = jüngstes echtes Änderungsdatum der enthaltenen Produkte (sonst Build-Datum).
  const categoryLastmod = (catId) => {
    const dates = productsInCategory(products, catId)
      .map((p) => (p.updatedAt && !isNaN(new Date(p.updatedAt).getTime())) ? new Date(p.updatedAt).toISOString().slice(0, 10) : null)
      .filter(Boolean)
      .sort();
    return dates.length ? dates[dates.length - 1] : TODAY;
  };
  const sitemapAll = [
    ...routes.map((r) => {
      const lastmod = r.path.startsWith("/kategorie/") ? categoryLastmod(r.path.slice("/kategorie/".length)) : TODAY;
      return { loc: SITE + (r.home ? "/" : r.path + "/"), priority: r.priority || "0.7", changefreq: "weekly", lastmod };
    }),
    ...productUrls.map((u) => ({ loc: u.loc, priority: u.priority, changefreq: "weekly", lastmod: u.lastmod })),
    ...blogUrls.map((u) => ({ loc: u.loc, priority: u.priority, changefreq: "monthly", lastmod: u.lastmod })),
  ];
  // Doppelte URLs entfernen (z. B. zwei Artikel mit identischem Slug), erste gewinnt.
  const seenLoc = new Set();
  const sitemapUrls = sitemapAll.filter((u) => (seenLoc.has(u.loc) ? false : (seenLoc.add(u.loc), true)));
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    sitemapUrls.map((u) => `  <url><loc>${xmlEsc(u.loc)}</loc><lastmod>${u.lastmod || TODAY}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join("\n") +
    `\n</urlset>\n`;
  writeFileSync(join(DIST, "sitemap.xml"), sitemap, "utf8");

  // llms.txt: Kurzueberblick fuer KI-Agenten (https://llmstxt.org), Links auf die Markdown-Fassungen.
  const liveBlog = (blogPosts || []).filter((b) => isBlogLive(b));
  const llms = [
    "# IT-MARKET · IT-Service Rettenegger",
    "",
    "> Regionaler IT-Fachbetrieb aus Reichraming (Bezirk Steyr-Land, Oberösterreich). Videoüberwachung, WLAN & Netzwerk, NAS, Smart Home, Hotspot-Lösungen und PC-Hardware für Privatkunden und kleine Betriebe – mit Beratung, Montage und Einrichtung vor Ort. Der Shop ist ein Angebots-Shop: Produkte in den Warenkorb legen und ein unverbindliches Angebot per E-Mail anfordern; bezahlt wird erst nach Zusage.",
    "",
    `Kontakt: ${BIZ.street}, ${BIZ.city}, ${BIZ.country} · Telefon ${BIZ.phone} · E-Mail ${BIZ.email} · ${BIZ.hours}. Erstberatung kostenlos. Jede Seite gibt es auch als Markdown (index.md an die URL anhängen oder Header "Accept: text/markdown" senden).`,
    "",
    "## Kategorien",
    "",
    ...Object.keys(CATEGORY_NAMES).map((id) => `- [${CATEGORY_NAMES[id]}](${SITE}/kategorie/${id}/index.md): ${productsInCategory(products, id).length} Produkte`),
    "",
    "## Produkte",
    "",
    ...products.map((p) => `- [${p.name}](${SITE}/produkt/${productSlug(p)}/index.md): ${mdPrice(p)}`),
    "",
    "## Ratgeber",
    "",
    ...liveBlog.map((b) => `- [${b.title}](${SITE}/blog/${blogSlug(b)}/index.md)${b.excerpt ? `: ${String(b.excerpt).replace(/\s+/g, " ").slice(0, 160)}` : ""}`),
    "",
    "## Unternehmen",
    "",
    `- [PC- & Laptop-Reparatur Steyr mit Preisen](${SITE}/pc-service/index.md)`,
    `- [Über uns](${SITE}/ueber-uns/index.md)`,
    `- [Kontakt](${SITE}/kontakt/index.md)`,
    `- [Impressum](${SITE}/impressum/)`,
    `- [Datenschutz](${SITE}/datenschutz/)`,
    "",
    "## Optional",
    "",
    `- [Sitemap](${SITE}/sitemap.xml)`,
    `- [YouTube-Kanal](https://www.youtube.com/@BewachtVernetzt)`,
    "",
  ].join("\n");
  writeFileSync(join(DIST, "llms.txt"), llms, "utf8");

  const blogCount = blogUrls.length;
  console.log(`Prerender: ${ssrCount} davon fertig gerendert (SSR).`);
  console.log(`Prerender: ${count} Seiten erzeugt (${products.length} Produkte, ${blogCount} Blog-Artikel), sitemap.xml mit ${sitemapUrls.length} URLs.`);
} catch (e) {
  console.error("Prerender übersprungen (Build läuft trotzdem):", (e && e.message) || e);
}
process.exit(0);
