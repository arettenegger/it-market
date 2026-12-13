// Lieferanten-Check: liest Verfügbarkeit, Preis und Bearbeitungszeit von Lieferanten-Produktseiten
// (memorypc.de, notebooksbilliger.de, reolink.com, eu.store.ui.com, ai-de.ugreen.com, eustore.qnap.com, cyberport.at).
// Quelle sind die strukturierten Produktdaten (schema.org JSON-LD), die die Shops auf jeder
// Produktseite für Suchmaschinen ausliefert – kein Auslesen von sichtbarem Text.

// Unterstützte Lieferanten. defaultHandling: Bearbeitungszeit in Werktagen, wenn die Seite keine angibt.
export const SUPPLIERS = {
  "memorypc.de": { name: "memorypc", defaultHandling: null },
  "notebooksbilliger.de": { name: "notebooksbilliger", defaultHandling: [1, 2] },
  "reolink.com": { name: "Reolink", defaultHandling: [2, 4] },
  "eu.store.ui.com": { name: "Ubiquiti Store", defaultHandling: [1, 3] },
  // Shopify-Shop ohne Produktdaten im HTML: Abfrage über die öffentliche Produkt-Schnittstelle (/products/<name>.js)
  "ai-de.ugreen.com": { name: "UGREEN", defaultHandling: [1, 3], kind: "shopify" },
  // QNAP EU-Shop (Magento): der Preis in den Produktdaten ist netto, die Seite zeigt brutto je nach Land
  "eustore.qnap.com": { name: "QNAP eStore", defaultHandling: [1, 3], priceNet: true },
  "cyberport.at": { name: "Cyberport", defaultHandling: null },
};
const UA = "IT-MARKET Verfuegbarkeitscheck (+https://it-market.at; support@it-market.at)";

/** Lieferant zu einem Link (oder null). */
export function supplierOf(url) {
  try {
    const u = new URL(String(url || "").trim());
    if (u.protocol !== "https:") return null;
    const host = u.hostname.replace(/^www\./, "");
    return SUPPLIERS[host] ? { key: host, ...SUPPLIERS[host] } : null;
  } catch {
    return null;
  }
}

/** Nur Links zu erlaubten Lieferanten (Schutz gegen beliebige Abrufe). */
export function isSupplierUrl(url) {
  return !!supplierOf(url);
}

const AVAILABLE = ["InStock", "LimitedAvailability", "OnlineOnly", "InStoreOnly"];
const ORDERABLE = [...AVAILABLE, "PreOrder", "BackOrder", "PreSale"];
const LABELS = {
  InStock: "Auf Lager", LimitedAvailability: "Begrenzt verfügbar", OnlineOnly: "Auf Lager", InStoreOnly: "Auf Lager",
  PreOrder: "Vorbestellung", PreSale: "Vorverkauf", BackOrder: "Nachbestellt", OutOfStock: "Nicht lieferbar",
  SoldOut: "Ausverkauft", Discontinued: "Nicht mehr erhältlich",
};

const isType = (d, t) => d && (d["@type"] === t || (Array.isArray(d["@type"]) && d["@type"].includes(t)));
const firstOffer = (o) => (Array.isArray(o) ? o : [o]).find(Boolean) || {};
const offerPrice = (offer) => {
  const spec = (Array.isArray(offer.priceSpecification) ? offer.priceSpecification : [offer.priceSpecification]).find((x) => x && x.price != null) || {};
  const raw = offer.price ?? offer.lowPrice ?? spec.price;
  const n = Number(String(raw ?? "").replace(",", "."));
  return { price: Number.isFinite(n) && raw != null && raw !== "" ? n : null, net: spec.valueAddedTaxIncluded === false || offer.valueAddedTaxIncluded === false };
};

/** Bei Produktgruppen (z. B. Ubiquiti Store) die passende Variante wählen: ?variant= aus dem Link, sonst EU-Version, sonst die erste. */
function pickVariant(group, url) {
  const vars = (Array.isArray(group.hasVariant) ? group.hasVariant : []).filter(Boolean);
  if (!vars.length) return group;
  let wanted = "";
  try { wanted = new URL(url).searchParams.get("variant") || ""; } catch { /* ohne Link */ }
  const byParam = wanted && vars.find((v) => { try { return new URL(v.url).searchParams.get("variant") === wanted; } catch { return false; } });
  return byParam || vars.find((v) => /(^|[-\s/])EU([-\s]|$)/i.test(`${v.sku || ""} ${v.name || ""}`)) || vars[0];
}

/** Wertet das HTML einer Produktseite aus. */
export function parseProductPage(html, supplier = null, url = "") {
  const blocks = [...String(html).matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const b of blocks) {
    let data;
    // Manche Shops liefern Zeilenumbrüche/Tabs ungeschützt in Texten aus – vor dem Einlesen entschärfen.
    try { data = JSON.parse(b[1].replace(/[\u0000-\u001F]+/g, " ").trim()); } catch { continue; }
    const list = (Array.isArray(data) ? data : [data]).flatMap((d) => (d && d["@graph"]) ? d["@graph"] : [d]);
    const group = list.find((d) => isType(d, "ProductGroup"));
    const product = group ? pickVariant(group, url) : list.find((d) => isType(d, "Product"));
    if (!product) continue;
    const offer = firstOffer(product.offers);
    const availability = String(offer.availability || "").split("/").pop() || "";
    const ht = offer?.shippingDetails?.deliveryTime?.handlingTime || {};
    const { price, net } = offerPrice(offer);
    let hMin = Number.isFinite(Number(ht.minValue)) ? Number(ht.minValue) : null;
    let hMax = Number.isFinite(Number(ht.maxValue)) ? Number(ht.maxValue) : null;
    if (hMin == null && hMax == null && supplier?.defaultHandling && AVAILABLE.includes(availability)) [hMin, hMax] = supplier.defaultHandling;
    // Sichtbarer Verfügbarkeitstext (z. B. notebooksbilliger: „Sofort ab Lager / Express“)
    const vis = String(html).match(/js-availability-text[^>]*>\s*<span[^>]*>\s*([^<]{2,80}?)\s*<\/span>/i);
    return {
      ok: true,
      name: String(product.name || group?.name || ""),
      sku: String(product.sku || product.mpn || ""),
      availability,
      label: (vis && vis[1].replace(/\s+/g, " ").trim()) || LABELS[availability] || availability || "unbekannt",
      available: AVAILABLE.includes(availability),
      orderable: ORDERABLE.includes(availability),
      price,
      priceNet: net || !!supplier?.priceNet,
      handlingMin: hMin,
      handlingMax: hMax,
    };
  }
  return { ok: false, error: "Keine Produktdaten auf der Seite gefunden" };
}

/** Shopify-Produkt (Antwort von /products/<name>.js) auswerten. Variante aus ?variant=<id>, sonst die erste. */
export function parseShopifyProduct(j, supplier = null, url = "") {
  if (!j || !Array.isArray(j.variants) || !j.variants.length) return { ok: false, error: "Keine Produktdaten gefunden" };
  let wanted = "";
  try { wanted = new URL(url).searchParams.get("variant") || ""; } catch { /* ohne Link */ }
  const v = (wanted && j.variants.find((x) => String(x.id) === wanted)) || j.variants[0];
  const available = !!v.available;
  const availability = available ? "InStock" : "OutOfStock";
  const price = Number.isFinite(Number(v.price)) ? Number(v.price) / 100 : null; // Shopify liefert Cent
  const [hMin, hMax] = available && supplier?.defaultHandling ? supplier.defaultHandling : [null, null];
  return {
    ok: true,
    name: `${j.title || ""}${j.variants.length > 1 && v.title ? ` – ${v.title}` : ""}`,
    sku: String(v.sku || ""),
    availability,
    label: LABELS[availability],
    available,
    orderable: available,
    price,
    priceNet: false,
    handlingMin: hMin,
    handlingMax: hMax,
  };
}

/** Ruft eine Produktseite ab und wertet sie aus. */
export async function fetchSupplier(url) {
  const supplier = supplierOf(url);
  if (!supplier) return { ok: false, error: "Kein unterstützter Lieferanten-Link" };
  if (supplier.kind === "shopify") {
    try {
      const u = new URL(url);
      const m = u.pathname.match(/\/products\/([^/?#]+)/);
      if (!m) return { ok: false, error: "Link führt nicht zu einer Produktseite (/products/…)" };
      const api = `${u.origin}/products/${m[1].replace(/\.js$/, "")}.js`;
      const res = await fetch(api, { headers: { "User-Agent": UA, "Accept": "application/json" }, signal: AbortSignal.timeout(20000) });
      if (res.status === 404 || res.status === 410) return { ok: false, gone: true, error: `Seite nicht gefunden (${res.status})` };
      if (!res.ok) return { ok: false, error: `Abruf fehlgeschlagen (HTTP ${res.status})` };
      return parseShopifyProduct(await res.json(), supplier, url);
    } catch (e) {
      return { ok: false, error: `Abruf fehlgeschlagen (${e?.name === "TimeoutError" ? "Zeitüberschreitung" : String(e?.message || e).slice(0, 120)})` };
    }
  }
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, "Accept": "text/html", "Accept-Language": "de-DE,de;q=0.9" },
      redirect: "follow",
      signal: AbortSignal.timeout(20000),
    });
    if (res.status === 404 || res.status === 410) return { ok: false, gone: true, error: `Seite nicht gefunden (${res.status})` };
    if (!res.ok) return { ok: false, error: `Abruf fehlgeschlagen (HTTP ${res.status})` };
    return parseProductPage(await res.text(), supplier, url);
  } catch (e) {
    return { ok: false, error: `Abruf fehlgeschlagen (${e?.name === "TimeoutError" ? "Zeitüberschreitung" : String(e?.message || e).slice(0, 120)})` };
  }
}

/** Lieferzeit für Kunden: Bearbeitungszeit beim Lieferanten + Versand zu uns/zum Kunden. */
export function deliveryText(r, extraMin, extraMax) {
  if (r.handlingMin == null && r.handlingMax == null) return null;
  const lo = (r.handlingMin ?? r.handlingMax) + extraMin;
  const hi = (r.handlingMax ?? r.handlingMin) + extraMax;
  return lo === hi ? `${lo} Werktage` : `${lo}–${hi} Werktage`;
}

/** Felder, die am Produkt im Shop gesetzt werden sollen (nur bei erfolgreichem Abruf). */
export function productPatch(r, extraMin, extraMax) {
  if (!r.ok) return null;
  const patch = { inStock: r.orderable, supplierAvailable: r.available };
  const d = r.orderable ? deliveryText(r, extraMin, extraMax) : null;
  if (d) patch.shippingStatus = d;
  return patch;
}

/** Vergleicht alten und neuen Stand und liefert lesbare Änderungen für die E-Mail. */
export function describeChanges(prev, next, euro) {
  if (!prev || !prev.ok || !next.ok) return [];
  const out = [];
  if (prev.availability !== next.availability) out.push(`Verfügbarkeit: ${prev.label} → ${next.label}`);
  if (prev.price != null && next.price != null && Math.abs(prev.price - next.price) >= 0.01) {
    const diff = next.price - prev.price;
    out.push(`Preis${next.priceNet ? " (netto)" : ""}: ${euro(prev.price)} → ${euro(next.price)} (${diff > 0 ? "+" : "−"}${euro(Math.abs(diff))})`);
  }
  return out;
}
