// WebMCP: stellt KI-Agenten im Browser Werkzeuge zur Verfügung
// (navigator.modelContext, siehe https://webmachinelearning.github.io/webmcp/).
// Nur lesende Werkzeuge; Anfragen sendet weiterhin der Mensch selbst über das Formular.
import { Product } from "../types";
import { productSlug, categoryIdFromName } from "./slug";

const SITE = "https://it-market.at";
const CATEGORY_IDS = ["kameras", "netzwerke", "nas", "hotspot", "smarthome", "pc-hardware"];

const BUSINESS = {
  name: "IT-MARKET · IT-Service Rettenegger",
  adresse: "Sulzbachstraße 2, 4462 Reichraming, Österreich",
  telefon: "+43 7255 211 00",
  email: "support@it-market.at",
  oeffnungszeiten: "Mo – Fr 08:00 – 18:00 Uhr",
  leistungen: ["Videoüberwachung", "WLAN & Netzwerk", "NAS", "Smart Home", "Hotspot-Lösungen", "PC-Hardware & PC-Service"],
  bestellung: "Produkte in den Warenkorb legen und ein unverbindliches Angebot per E-Mail anfordern. Erstberatung kostenlos.",
  seiten: { kontakt: `${SITE}/kontakt/`, ueberUns: `${SITE}/ueber-uns/`, impressum: `${SITE}/impressum/`, datenschutz: `${SITE}/datenschutz/` },
};

let products: Product[] = [];
export function setWebMcpProducts(list: Product[]) {
  if (Array.isArray(list)) products = list;
}

const plain = (html?: string) => (html || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const summary = (p: Product) => ({
  name: p.name,
  marke: (p as any).brand || undefined,
  kategorie: categoryIdFromName(p.category),
  preis_eur: p.price > 0 ? p.price : null,
  lieferbar: p.inStock !== false,
  kurzbeschreibung: plain(p.shortDescription).slice(0, 300) || undefined,
  url: `${SITE}/produkt/${productSlug(p)}/`,
  slug: productSlug(p),
});
const result = (data: unknown) => ({ content: [{ type: "text", text: JSON.stringify(data, null, 2) }] });

const TOOLS = [
  {
    name: "produkte_suchen",
    description: "Durchsucht das Sortiment von IT-MARKET (IP-Kameras, Netzwerk, NAS, Hotspot, Smart Home, PC-Hardware). Liefert Name, Preis in Euro inkl. MwSt., Kategorie und Link.",
    inputSchema: {
      type: "object",
      properties: {
        suchbegriff: { type: "string", description: "Freitext, z. B. 'Außenkamera', 'WiFi 7', 'NAS 4 Schächte'. Leer = alle." },
        kategorie: { type: "string", enum: CATEGORY_IDS, description: "Optional auf eine Kategorie einschränken." },
        max_preis: { type: "number", description: "Optional: Höchstpreis in Euro." },
      },
    },
    annotations: { readOnlyHint: true },
    execute: async (args: { suchbegriff?: string; kategorie?: string; max_preis?: number } = {}) => {
      const words = (args.suchbegriff || "").toLowerCase().split(/\s+/).filter(Boolean);
      const hits = products.filter((p) => {
        if (args.kategorie && categoryIdFromName(p.category) !== args.kategorie) return false;
        if (args.max_preis && p.price > args.max_preis) return false;
        const hay = `${p.name} ${(p as any).brand || ""} ${p.category} ${plain(p.shortDescription)} ${(p.features || []).join(" ")}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      });
      return result({ anzahl: hits.length, produkte: hits.slice(0, 25).map(summary) });
    },
  },
  {
    name: "produkt_details",
    description: "Liefert alle Angaben zu einem Produkt von IT-MARKET: Preis, Merkmale, technische Daten und Beschreibung.",
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string", description: "Slug aus produkte_suchen oder der letzte Teil der Produkt-URL." } },
      required: ["slug"],
    },
    annotations: { readOnlyHint: true },
    execute: async ({ slug }: { slug: string }) => {
      const s = (slug || "").toLowerCase().replace(/^.*\/produkt\//, "").replace(/\/+$/, "");
      const p = products.find((x) => productSlug(x) === s || x.id === s);
      if (!p) return result({ fehler: `Kein Produkt mit dem Slug "${slug}" gefunden. Erst produkte_suchen verwenden.` });
      return result({
        ...summary(p),
        merkmale: p.features || [],
        technische_daten: p.specs || {},
        beschreibung: plain(p.description).slice(0, 4000),
      });
    },
  },
  {
    name: "kontaktdaten",
    description: "Kontaktdaten, Adresse, Öffnungszeiten und Leistungen von IT-MARKET / IT-Service Rettenegger in Reichraming (Oberösterreich).",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    execute: async () => result(BUSINESS),
  },
];

let registered = false;
export function registerWebMcpTools() {
  if (registered || typeof navigator === "undefined") return;
  const mc = (navigator as any).modelContext;
  if (!mc) return;
  registered = true;
  try {
    if (typeof mc.registerTool === "function") TOOLS.forEach((t) => mc.registerTool(t));
    else if (typeof mc.provideContext === "function") mc.provideContext({ tools: TOOLS });
  } catch (e) {
    console.warn("WebMCP-Registrierung fehlgeschlagen:", e);
  }
}
