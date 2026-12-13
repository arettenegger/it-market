// Lieferanten-Check: liest Verfügbarkeit, Preis und Bearbeitungszeit von memorypc.de-Produktseiten.
// Quelle sind die strukturierten Produktdaten (schema.org JSON-LD), die memorypc.de auf jeder
// Produktseite für Suchmaschinen ausliefert – kein Auslesen von sichtbarem Text.

export const SUPPLIER_HOSTS = ["memorypc.de", "www.memorypc.de"];
const UA = "IT-MARKET Verfuegbarkeitscheck (+https://it-market.at; support@it-market.at)";

/** Nur Links zu erlaubten Lieferanten (Schutz gegen beliebige Abrufe). */
export function isSupplierUrl(url) {
  try {
    const u = new URL(String(url || "").trim());
    return u.protocol === "https:" && SUPPLIER_HOSTS.includes(u.hostname);
  } catch {
    return false;
  }
}

const AVAILABLE = ["InStock", "LimitedAvailability", "OnlineOnly", "InStoreOnly"];
const ORDERABLE = [...AVAILABLE, "PreOrder", "BackOrder", "PreSale"];
const LABELS = {
  InStock: "Auf Lager", LimitedAvailability: "Begrenzt verfügbar", OnlineOnly: "Auf Lager", InStoreOnly: "Auf Lager",
  PreOrder: "Vorbestellung", PreSale: "Vorverkauf", BackOrder: "Nachbestellt", OutOfStock: "Nicht lieferbar",
  SoldOut: "Ausverkauft", Discontinued: "Nicht mehr erhältlich",
};

/** Wertet das HTML einer Produktseite aus. */
export function parseProductPage(html) {
  const blocks = [...String(html).matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const b of blocks) {
    let data;
    try { data = JSON.parse(b[1].trim()); } catch { continue; }
    const list = (Array.isArray(data) ? data : [data]).flatMap((d) => (d && d["@graph"]) ? d["@graph"] : [d]);
    const product = list.find((d) => d && (d["@type"] === "Product" || (Array.isArray(d["@type"]) && d["@type"].includes("Product"))));
    if (!product) continue;
    const offer = (Array.isArray(product.offers) ? product.offers : [product.offers]).find(Boolean) || {};
    const availability = String(offer.availability || "").split("/").pop() || "";
    const ht = offer?.shippingDetails?.deliveryTime?.handlingTime || {};
    const price = Number(offer.price ?? offer.lowPrice);
    return {
      ok: true,
      name: String(product.name || ""),
      sku: String(product.sku || product.mpn || ""),
      availability,
      label: LABELS[availability] || availability || "unbekannt",
      available: AVAILABLE.includes(availability),
      orderable: ORDERABLE.includes(availability),
      price: Number.isFinite(price) ? price : null,
      handlingMin: Number.isFinite(Number(ht.minValue)) ? Number(ht.minValue) : null,
      handlingMax: Number.isFinite(Number(ht.maxValue)) ? Number(ht.maxValue) : null,
    };
  }
  return { ok: false, error: "Keine Produktdaten auf der Seite gefunden" };
}

/** Ruft eine Produktseite ab und wertet sie aus. */
export async function fetchSupplier(url) {
  if (!isSupplierUrl(url)) return { ok: false, error: "Kein memorypc.de-Link" };
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, "Accept": "text/html", "Accept-Language": "de-DE,de;q=0.9" },
      redirect: "follow",
      signal: AbortSignal.timeout(20000),
    });
    if (res.status === 404 || res.status === 410) return { ok: false, gone: true, error: `Seite nicht gefunden (${res.status})` };
    if (!res.ok) return { ok: false, error: `Abruf fehlgeschlagen (HTTP ${res.status})` };
    return parseProductPage(await res.text());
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
    out.push(`Preis: ${euro(prev.price)} → ${euro(next.price)} (${diff > 0 ? "+" : "−"}${euro(Math.abs(diff))})`);
  }
  return out;
}
