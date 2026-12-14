import React, { useState, useEffect, lazy, Suspense } from "react";
import Header from "./components/Header";
import HomeHero from "./components/HomeHero";
import HomeSections from "./components/HomeSections";
import Categories from "./components/Categories";
import Bestsellers from "./components/Bestsellers";
import WhyUs from "./components/WhyUs";
import Brands from "./components/Brands";
import Applications from "./components/Applications";
import Reviews from "./components/Reviews";
import Faq from "./components/Faq";
import Newsletter from "./components/Newsletter";
import Footer from "./components/Footer";
import BlogTeaser from "./components/BlogTeaser";
import CookieConsent from "./components/CookieConsent";

// Schwere/selten genutzte Komponenten erst bei Bedarf nachladen (kleineres Start-Bundle → schnelleres Handy-Laden)
const CartDrawer = lazy(() => import("./components/CartDrawer"));
const Configurator = lazy(() => import("./components/Configurator"));
const CallbackModal = lazy(() => import("./components/CallbackModal"));
const AdminPanel = lazy(() => import("./components/AdminPanel"));
const BlogSection = lazy(() => import("./components/BlogSection"));
const CategoryPage = lazy(() => import("./components/CategoryPage"));
const ImpressumModal = lazy(() => import("./components/ImpressumModal"));
const DatenschutzModal = lazy(() => import("./components/DatenschutzModal"));
const AboutUsModal = lazy(() => import("./components/AboutUsModal"));
const ContactPage = lazy(() => import("./components/ContactPage"));
const ProductPage = lazy(() => import("./components/ProductPage"));
const ServicePage = lazy(() => import("./components/ServicePage"));
import { Product, CartItem, BlogPost, ConfiguratorData, Review, Category, PageSeo, HomeVideo, DEFAULT_HOME_VIDEOS, formatPrice, registerCategorySpecLabels } from "./types";
import { productSlug, resolveProduct, categoryIdFromName, blogSlug, resolveBlogPost } from "./lib/slug";
import { setWebMcpProducts } from "./lib/webmcp";
import { idleGate } from "./lib/idle";
import { DEFAULT_CONFIGURATOR_DATA, REVIEWS, CATEGORIES } from "./data";
import { initAnalytics, trackPageView } from "./lib/analytics";
import { descriptionToPlain } from "./components/ProductDescription";
import { recordPageView } from "./lib/pageStats";
import { ShoppingBag, ChevronRight, Shield, Check, CheckCircle2, ShieldCheck, Mail } from "lucide-react";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

type PageKey = "home" | "blog" | "blogPost" | "category" | "product" | "impressum" | "datenschutz" | "about" | "kontakt" | "service";

// URL <-> Ansicht (echte Adressen für SEO & Deep-Links)
function buildPath(page: PageKey, categoryId?: string, slug?: string): string {
  // Einheitlich MIT Trailing-Slash (passt zur Ordnerstruktur der vorgerenderten Seiten).
  switch (page) {
    case "blog": return "/blog/";
    case "blogPost": return "/blog/" + (slug || "") + "/";
    case "category": return "/kategorie/" + (categoryId || "pc-hardware") + "/";
    case "product": return "/produkt/" + (slug || "") + "/";
    case "kontakt": return "/kontakt/";
    case "about": return "/ueber-uns/";
    case "service": return "/pc-service/";
    case "impressum": return "/impressum/";
    case "datenschutz": return "/datenschutz/";
    default: return "/";
  }
}
const KNOWN_CATEGORY_IDS = new Set(["kameras", "netzwerke", "nas", "smarthome", "smart-home", "hotspot", "pc-hardware", "nvr"]);
function isKnownCategory(id: string | undefined, cats: Category[]): boolean {
  if (!id) return false;
  return KNOWN_CATEGORY_IDS.has(id) || CATEGORIES.some((c) => c.id === id) || cats.some((c) => c.id === id || categoryIdFromName(c.name) === id);
}
function parsePath(pathname: string): { page: PageKey; categoryId?: string; productSlug?: string; blogSlug?: string } {
  const p = (pathname || "/").replace(/\/+$/, "") || "/";
  if (p === "/blog") return { page: "blog" };
  if (p.startsWith("/blog/")) {
    return { page: "blogPost", blogSlug: decodeURIComponent(p.slice("/blog/".length)) };
  }
  if (p === "/kontakt") return { page: "kontakt" };
  if (p === "/ueber-uns") return { page: "about" };
  if (p === "/pc-service") return { page: "service" };
  if (p === "/impressum") return { page: "impressum" };
  if (p === "/datenschutz") return { page: "datenschutz" };
  if (p.startsWith("/produkt/")) {
    return { page: "product", productSlug: decodeURIComponent(p.slice("/produkt/".length)) };
  }
  if (p.startsWith("/kategorie/")) {
    const id = p.slice("/kategorie/".length);
    return { page: "category", categoryId: decodeURIComponent(id) };
  }
  return { page: "home" };
}
const INITIAL_ROUTE = parsePath(typeof window !== "undefined" ? window.location.pathname : "/");

// Seed-Daten aus dem vorgerenderten HTML (<script id="__APP_DATA__">). Damit kann die App
// Produkte/Kategorien/SEO sofort rendern – auch bevor/ohne dass Firestore lädt (Soft-404-Fix).
type HomeSeo = { seoTitle?: string; metaDescription?: string; h1?: string };
const CLIENT_SEED: { products?: Product[]; blogPosts?: BlogPost[]; categories?: Category[]; pageSeo?: Record<string, PageSeo>; heroImages?: Record<string, string>; homeSeo?: HomeSeo; serviceOptions?: ConfiguratorData["serviceOptions"] } = (() => {
  try {
    if (typeof document === "undefined") return {};
    const el = document.getElementById("__APP_DATA__");
    return el && el.textContent ? JSON.parse(el.textContent) : {};
  } catch {
    return {};
  }
})();

type AppSeed = typeof CLIENT_SEED;
// ssrPath/ssrSeed: nur beim Vorrendern im Build (scripts/prerender.mjs) gesetzt.
export default function App({ ssrPath, ssrSeed }: { ssrPath?: string; ssrSeed?: AppSeed } = {}) {
  const initialRoute = ssrPath !== undefined ? parsePath(ssrPath) : INITIAL_ROUTE;
  const APP_SEED: AppSeed = ssrSeed || CLIENT_SEED;
  const [currentPage, setCurrentPage] = useState<PageKey>(initialRoute.page);
  const [activeCategoryId, setActiveCategoryId] = useState<string>(initialRoute.categoryId || "pc-hardware");
  const [activeProductSlug, setActiveProductSlug] = useState<string>(initialRoute.productSlug || "");
  const [activeBlogSlug, setActiveBlogSlug] = useState<string>(initialRoute.blogSlug || "");
  const [callbackTopic, setCallbackTopic] = useState<string>("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCallbackOpen, setIsCallbackOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  // Admin-Status: ausschließlich per Firebase-Login (PIN-Login wurde entfernt).
  // Steuert u. a. die Sichtbarkeit von Inline-Bearbeiten-Buttons (z. B. im Hero).
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  useEffect(() => {
    let active = true;
    let unsub: () => void = () => {};
    (async () => {
      // Firebase-Auth erst nach dem ersten Rendern laden, damit das schwere
      // Firebase-SDK nicht den initialen Seitenaufbau (Mobile-Performance) blockiert.
      await idleGate;
      if (!active) return;
      const [{ auth }, { onAuthStateChanged }] = await Promise.all([
        import("./lib/firebase"),
        import("firebase/auth"),
      ]);
      if (!active) return;
      setIsAdmin(!!auth.currentUser);
      unsub = onAuthStateChanged(auth, (user) => setIsAdmin(!!user));
    })();
    return () => { active = false; unsub(); };
  }, []);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>(() => (APP_SEED.products && APP_SEED.products.length ? APP_SEED.products : []));
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() => (APP_SEED.blogPosts && APP_SEED.blogPosts.length ? APP_SEED.blogPosts : []));
  const [reviews, setReviews] = useState<Review[]>(REVIEWS);
  const [categories, setCategories] = useState<Category[]>(() => (APP_SEED.categories && APP_SEED.categories.length ? APP_SEED.categories : CATEGORIES));
  useEffect(() => { setWebMcpProducts(products); }, [products]);
  // Frei benennbare Spec-Feld-Bezeichnungen je Kategorie registrieren (für getSpecLabels).
  useEffect(() => { registerCategorySpecLabels(categories); }, [categories]);
  const [configuratorData, setConfiguratorData] = useState<ConfiguratorData>(() => (APP_SEED.serviceOptions && APP_SEED.serviceOptions.length ? { ...DEFAULT_CONFIGURATOR_DATA, serviceOptions: APP_SEED.serviceOptions } : DEFAULT_CONFIGURATOR_DATA));
  const [logoImage, setLogoImage] = useState<string>("");
  const [pageSeo, setPageSeo] = useState<Record<string, PageSeo>>(() => APP_SEED.pageSeo || {});
  const [homeSeo, setHomeSeo] = useState<HomeSeo>(() => APP_SEED.homeSeo || {});
  const [homeVideos, setHomeVideos] = useState<HomeVideo[]>(DEFAULT_HOME_VIDEOS);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(new Date());
  const [heroImages, setHeroImages] = useState<Record<string, string>>(() => ({
    kameras: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=1920",
    smarthome: "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&q=80&w=1920",
    nas: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1920",
    netzwerk: "/netzwerk-hero-section.jpg",
    ...(APP_SEED.heroImages || {}),
  }));

  const [heroVideos, setHeroVideos] = useState<Record<string, string>>({
    smarthome: "https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/store-aisle-detection.mp4"
  });

  const [doiConfirmedInfo, setDoiConfirmedInfo] = useState<{ email: string; message: string; success: boolean } | null>(null);
  // true, sobald die Shop-Daten erstmals aus der Cloud geladen sind (verhindert kurzes Aufblitzen der Standard-/Unsplash-Bilder)
  const [cloudLoaded, setCloudLoaded] = useState(false);
  // true erst, wenn ECHTE Firestore-Daten geladen wurden (nicht aus leerem Offline-Cache).
  // Steuert "Produkt nicht gefunden" + noindex, damit Googlebot (Firestore evtl. nicht
  // erreichbar) nicht faelschlich eine Nicht-gefunden-Seite sieht.
  const [dataConfirmed, setDataConfirmed] = useState(false);

  // Initialize and persist state with localStorage
  useEffect(() => {
    // Check for Double Opt-In confirmation URL parameter (?confirm_newsletter=<token>&email=<email>)
    const urlParams = new URLSearchParams(window.location.search);
    const confirmToken = urlParams.get("confirm_newsletter") || urlParams.get("doi_token");
    const confirmEmail = urlParams.get("email");

    if (confirmToken) {
      import("./lib/newsletterService")
        .then(({ confirmDoubleOptIn }) => confirmDoubleOptIn(confirmToken, confirmEmail || undefined))
        .then((res) => {
          setDoiConfirmedInfo({
            email: res.email,
            message: res.message,
            success: res.success
          });
          const cleanUrl = window.location.pathname + window.location.hash;
          window.history.replaceState({}, document.title, cleanUrl);
        })
        .catch((err) => {
          console.error("DOI confirmation error:", err);
        });
    }

    // Check if URL has #admin or ?admin=1 for easy access on static hosting like Hostinger
    if (window.location.hash === "#admin" || window.location.search.includes("admin")) {
      setIsAdminOpen(true);
    }

    // Keyboard shortcut Ctrl + Shift + A to open admin
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        setIsAdminOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const sanitizeForFirestore = (obj: any): any => {
    if (obj === undefined) {
      return "";
    }
    if (obj === null) {
      return null;
    }
    if (typeof obj === 'string') {
      if (obj.startsWith('data:') && obj.length > 800000) {
        return "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=800";
      }
      return obj;
    }
    if (typeof obj !== 'object') {
      return obj;
    }
    if (Array.isArray(obj)) {
      return obj.map(item => sanitizeForFirestore(item));
    }
    const cleanObj: Record<string, any> = {};
    for (const key of Object.keys(obj)) {
      const val = obj[key];
      if (val !== undefined) {
        cleanObj[key] = sanitizeForFirestore(val);
      }
    }
    return cleanObj;
  };

  const syncToFirestore = async (newData: Record<string, any>) => {
    try {
      const cleanData = sanitizeForFirestore(newData);
      const [{ SHOP_DOC_REF }, { setDoc }] = await Promise.all([
        import("./lib/firebase"),
        import("firebase/firestore"),
      ]);
      await setDoc(SHOP_DOC_REF, cleanData, { merge: true });
      setLastSyncedAt(new Date());
    } catch (err) {
      // Fehler sichtbar machen (vorher nur in der Konsole, die Erfolgsmeldung erschien trotzdem).
      const msg = err instanceof Error ? err.message : String(err);
      const code = (err as { code?: string })?.code || "";
      console.error("Firestore Error (shop_data/main_config):", code, msg);
      const hint = /permission|unauthenticated/i.test(code + msg)
        ? "Keine Berechtigung – bitte im Admin ab- und wieder anmelden."
        : /maximum|exceeds|too large|size/i.test(msg)
          ? "Die Daten sind zu groß für Firestore (Limit 1 MB pro Dokument) – z. B. ein Bild verkleinern oder entfernen."
          : /offline|unavailable|network/i.test(code + msg)
            ? "Keine Verbindung zu Firebase – Internetverbindung prüfen und erneut speichern."
            : "";
      window.alert(`Speichern fehlgeschlagen – die Änderung ist NICHT gespeichert.\n\n${hint ? hint + "\n\n" : ""}Technische Meldung: ${code ? code + ": " : ""}${msg}`);
    }
  };

  useEffect(() => {
    // Warenkorb & Wunschliste dürfen lokal bleiben (keine Kundendaten,
    // pro Browser sinnvoll). Alle Shop-Daten kommen ausschließlich aus der Cloud.
    const savedCart = localStorage.getItem("bewacht_vernetzt_cart");
    if (savedCart) {
      try { setCart(JSON.parse(savedCart)); } catch (e) { console.error("Error reading cart", e); }
    }
    const savedWishlist = localStorage.getItem("bewacht_vernetzt_wishlist");
    if (savedWishlist) {
      try { setWishlist(JSON.parse(savedWishlist)); } catch (e) { console.error("Error reading wishlist", e); }
    }

    // Shop-Daten live aus Firestore laden (cloud-only, kein localStorage).
    // Änderungen im Admin erscheinen dadurch sofort bei allen Besuchern.
    const applyCloudData = (data: any) => {
      // Fehlende/leere Cloud-Felder NICHT durch Demo-Listen ersetzen, sondern den
      // bereits vorbelegten Stand (__APP_DATA__) behalten.
      setProducts((prev) => (Array.isArray(data?.products) && data.products.length ? data.products : prev));
      setBlogPosts((prev) => (Array.isArray(data?.blogPosts) && data.blogPosts.length ? data.blogPosts : prev));
      setReviews(Array.isArray(data?.reviews) && data.reviews.length ? data.reviews : REVIEWS);
      setCategories((prev) => (Array.isArray(data?.categories) && data.categories.length ? data.categories : prev));
      // Fehlende Felder (z.B. baseConfigurations bei Altdaten) aus den Defaults auffüllen,
      // vorhandene Firestore-Werte (Banner, Zusatzoptionen) bleiben erhalten.
      setConfiguratorData({ ...DEFAULT_CONFIGURATOR_DATA, ...(data?.configuratorData || {}) });
      if (typeof data?.logoImage === "string") setLogoImage(data.logoImage);
      if (data?.pageSeo && typeof data.pageSeo === "object") setPageSeo(data.pageSeo);
      if (data?.homeSeo && typeof data.homeSeo === "object") setHomeSeo(data.homeSeo);
      if (Array.isArray(data?.homeVideos)) setHomeVideos(data.homeVideos);
      if (data?.heroImages && typeof data.heroImages === "object") {
        setHeroImages((prev) => ({ ...prev, ...data.heroImages }));
      }
      if (data?.heroVideos && typeof data.heroVideos === "object") {
        setHeroVideos((prev) => ({ ...prev, ...data.heroVideos }));
      }
    };

    // Firebase erst NACH dem ersten Rendern nachladen (nicht im kritischen
    // Ladepfad) -> Startseite erscheint schneller. Danach live via onSnapshot.
    let unsub = () => {};
    let settled = false;
    const markLoaded = () => { if (!settled) { settled = true; setCloudLoaded(true); } };
    // Sicherheit: Hero nicht ewig warten lassen, falls Firebase langsam ist
    const timeoutId = setTimeout(markLoaded, 3500);

    (async () => {
      try {
        await idleGate;
        const [{ SHOP_DOC_REF }, { onSnapshot }] = await Promise.all([
          import("./lib/firebase"),
          import("firebase/firestore"),
        ]);
        unsub = onSnapshot(
          SHOP_DOC_REF,
          (snap) => {
            const fromCache = !!snap.metadata?.fromCache;
            if (snap.exists()) {
              applyCloudData(snap.data());
              setDataConfirmed(true);
              markLoaded();
            } else if (fromCache) {
              // Leerer Offline-Cache (Firestore nicht erreichbar): ignorieren und die
              // per __APP_DATA__ vorbelegten echten Daten behalten. KEIN Demo-Fallback,
              // kein markLoaded -> Googlebot sieht keine Nicht-gefunden-Seite.
              return;
            } else {
              // Server bestaetigt: Dokument existiert nicht (sollte nicht vorkommen).
              // Seed behalten, nicht auf Demo zurueckfallen.
              markLoaded();
            }
          },
          (err) => {
            console.error("Firestore onSnapshot error:", err);
            // Vorbelegte Daten behalten (kein Demo). cloudLoaded setzen, damit der Hero
            // nicht ewig wartet; dataConfirmed bleibt false -> kein faelschliches noindex.
            markLoaded();
          }
        );
      } catch (e) {
        console.error("Firebase konnte nicht geladen werden:", e);
        // Vorbelegte __APP_DATA__-Daten behalten (kein Demo); Hero nicht blockieren.
        markLoaded();
      }
    })();

    return () => { clearTimeout(timeoutId); unsub(); };
  }, []);

  // Eigener Seitentitel je Ansicht (SEO)
  useEffect(() => {
    const base = "IT-MARKET — Sicherheit, Netzwerk & IT-Hardware";
    const routeSlug = currentPage === "blogPost" ? activeBlogSlug : activeProductSlug;
    const routeKey = buildPath(currentPage, activeCategoryId, routeSlug); // mit Trailing-Slash (Canonical/URL)
    // SEO-Manager-Schlüssel & Analytics-Buckets bleiben ohne Trailing-Slash (stabil).
    const seoKey = routeKey === "/" ? "/" : routeKey.replace(/\/$/, "");
    const seo = pageSeo[seoKey];
    let title = base;
    let description = "";
    // Social-Vorschaubild (og:image): Standard, für Produkt/Artikel das jeweilige Bild.
    let ogImage = "https://it-market.at/og-image.jpg";
    if (currentPage === "category") {
      // Kategorien im Admin haben ggf. eine cat-… ID; darum über den Namen auf die semantische ID abbilden.
      const cat = categories.find((c) => categoryIdFromName(c.name) === activeCategoryId) || categories.find((c) => c.id === activeCategoryId);
      if (cat) {
        title = `${cat.name} kaufen & Angebot anfordern | IT-MARKET`;
        description = `${cat.name} bei IT-MARKET Österreich – ${(cat.description || "Top-Produkte zum besten Preis").slice(0, 120)}. Jetzt unverbindliches Angebot anfordern.`;
      }
    } else if (currentPage === "product") {
      const prod = resolveProduct(products, activeProductSlug);
      if (prod) {
        title = prod.seoTitle || `${prod.name} kaufen & Angebot anfordern | IT-MARKET`;
        description = prod.metaDescription || `${prod.name} bei IT-MARKET Österreich – ${descriptionToPlain(prod.description).slice(0, 130)}`;
        if (prod.image && /^https?:\/\//.test(prod.image)) ogImage = prod.image;
      }
    } else if (currentPage === "blog") {
      title = "Blog: Ratgeber zu Kameras, WLAN & NAS | IT-MARKET";
    } else if (currentPage === "blogPost") {
      const post = resolveBlogPost(blogPosts, activeBlogSlug);
      if (post) {
        // Artikel-Titel setzen; Doppel-Suffix "| IT-MARKET | IT-MARKET Ratgeber" vermeiden.
        const tBase = post.seoTitle && post.seoTitle.trim() ? post.seoTitle.trim() : post.title.trim();
        title = /\|\s*IT-MARKET/i.test(tBase) ? tBase : `${tBase} | IT-MARKET Blog`;
        description = post.metaDescription || post.excerpt || "";
        if (post.image && /^https?:\/\//.test(post.image)) ogImage = post.image;
      } else {
        // Nicht aufloesbarer Artikel: NICHT den Uebersichts-Titel verwenden (sonst Duplikat).
        title = "Artikel nicht gefunden | IT-MARKET";
      }
    } else if (currentPage === "kontakt") {
      title = "Kontakt & Beratung | IT-MARKET";
    } else if (currentPage === "about") {
      title = "Über uns | IT-MARKET";
    } else if (currentPage === "service") {
      title = "PC-Reparatur & IT-Service Steyr-Land – Preise | IT-MARKET";
      description = "PC- und Laptop-Reparatur, Windows-Neuinstallation, Datenrettung, E-Mail & Microsoft 365 – mit Festpreisen. Vor Ort im Bezirk Steyr-Land oder per Fernwartung.";
    } else if (currentPage === "impressum") {
      title = "Impressum | IT-MARKET";
    } else if (currentPage === "datenschutz") {
      title = "Datenschutz | IT-MARKET";
    }
    if (seo?.title) title = seo.title;
    if (seo?.description) description = seo.description;
    // Startseiten-/Kategorie-SEO-Felder (Admin) haben Vorrang vor dem SEO-Manager.
    if (currentPage === "home") {
      if (homeSeo?.seoTitle && homeSeo.seoTitle.trim()) title = homeSeo.seoTitle.trim();
      if (homeSeo?.metaDescription && homeSeo.metaDescription.trim()) description = homeSeo.metaDescription.trim();
    } else if (currentPage === "category") {
      const cat = categories.find((c) => categoryIdFromName(c.name) === activeCategoryId) || categories.find((c) => c.id === activeCategoryId);
      if (cat?.seoTitle && cat.seoTitle.trim()) title = cat.seoTitle.trim();
      if (cat?.metaDescription && cat.metaDescription.trim()) description = cat.metaDescription.trim();
    }
    document.title = title;

    // robots: eine echte "Produkt nicht gefunden"-Seite (Cloud geladen, Slug fehlt) -> noindex.
    const productMissing = currentPage === "product" && !resolveProduct(products, activeProductSlug);
    const blogPostMissing = currentPage === "blogPost" && !resolveBlogPost(blogPosts, activeBlogSlug);
    const categoryMissing = currentPage === "category" && !isKnownCategory(activeCategoryId, categories);
    const robotsVal = ((productMissing || blogPostMissing) && dataConfirmed) || categoryMissing ? "noindex, follow" : "index, follow";
    let robotsEl = document.querySelector('meta[name="robots"]');
    if (!robotsEl) {
      robotsEl = document.createElement("meta");
      robotsEl.setAttribute("name", "robots");
      document.head.appendChild(robotsEl);
    }
    robotsEl.setAttribute("content", robotsVal);

    // Meta-Beschreibung setzen (falls für diese Route bekannt)
    if (description) {
      let m = document.querySelector('meta[name="description"]');
      if (!m) {
        m = document.createElement("meta");
        m.setAttribute("name", "description");
        document.head.appendChild(m);
      }
      m.setAttribute("content", description);
    }

    // Canonical + Open Graph bei jeder (auch client-seitigen) Navigation aktualisieren
    const canonicalUrl = "https://it-market.at" + routeKey;
    let linkC = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!linkC) {
      linkC = document.createElement("link");
      linkC.setAttribute("rel", "canonical");
      document.head.appendChild(linkC);
    }
    linkC.setAttribute("href", canonicalUrl);
    const setOg = (prop: string, val: string) => {
      if (!val) return;
      let el = document.querySelector(`meta[property="${prop}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("property", prop);
        document.head.appendChild(el);
      }
      el.setAttribute("content", val);
    };
    setOg("og:url", canonicalUrl);
    setOg("og:title", title);
    if (description) setOg("og:description", description);
    setOg("og:image", ogImage);
    // twitter:image nutzt name= (nicht property=)
    let tw = document.querySelector('meta[name="twitter:image"]');
    if (!tw) {
      tw = document.createElement("meta");
      tw.setAttribute("name", "twitter:image");
      document.head.appendChild(tw);
    }
    tw.setAttribute("content", ogImage);
    // Seitenaufruf an Google Analytics melden (SPA-Navigation)
    trackPageView(seoKey, title);
    // Eigener anonymer Zähler (cookielos, unabhängig vom Consent)
    recordPageView(seoKey);
  }, [currentPage, activeCategoryId, activeProductSlug, activeBlogSlug, products, blogPosts, categories, pageSeo, homeSeo, dataConfirmed]);

  // Browser Zurück/Vorwärts-Buttons unterstützen (URL -> Ansicht) + Analytics init
  useEffect(() => {
    initAnalytics();
    const onPop = () => {
      const r = parsePath(window.location.pathname);
      setCurrentPage(r.page);
      if (r.categoryId) setActiveCategoryId(r.categoryId);
      setActiveProductSlug(r.productSlug || "");
      setActiveBlogSlug(r.blogSlug || "");
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);



  const syncProductToFirestore = async (newData: Record<string, any>) => {
    await syncToFirestore(newData);
  };

  const syncBlogToFirestore = async (newData: Record<string, any>) => {
    await syncToFirestore(newData);
  };

  const syncReviewToFirestore = async (newData: Record<string, any>) => {
    await syncToFirestore(newData);
  };

  const syncLogoToFirestore = async (newData: Record<string, any>) => {
    await syncToFirestore(newData);
  };

  const syncHeroToFirestore = async (newData: Record<string, any>) => {
    await syncToFirestore(newData);
  };

  const syncConfigToFirestore = async (newData: Record<string, any>) => {
    await syncToFirestore(newData);
  };

  const syncCategoryToFirestore = async (newData: Record<string, any>) => {
    await syncToFirestore(newData);
  };

  const handleRefreshFromCloud = async () => {
    try {
      const [{ SHOP_DOC_REF }, { getDoc }] = await Promise.all([
        import("./lib/firebase"),
        import("firebase/firestore"),
      ]);
      const docSnap = await getDoc(SHOP_DOC_REF);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.products) setProducts(data.products);
        if (data.blogPosts) setBlogPosts(data.blogPosts);
        if (data.reviews) setReviews(data.reviews);
        if (data.categories) setCategories(data.categories);
        if (data.configuratorData) setConfiguratorData({ ...DEFAULT_CONFIGURATOR_DATA, ...data.configuratorData });
        if (data.logoImage !== undefined) setLogoImage(data.logoImage);
        if (data.heroImages) setHeroImages(data.heroImages);
        if (data.heroVideos) setHeroVideos(data.heroVideos);
        if (Array.isArray(data.homeVideos)) setHomeVideos(data.homeVideos);

        setToastMessage("☁️ Alle Daten (Blog, Produkte, Header etc.) erfolgreich aus der Cloud aktualisiert!");
        setTimeout(() => setToastMessage(null), 4000);
      } else {
        alert("Keine Cloud-Daten gefunden.");
      }
    } catch (err: any) {
      console.error("Cloud refresh error:", err);
      const msg = err?.message || "";
      if (msg.includes("Quota limit exceeded") || msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED")) {
        alert("ℹ️ Firestore Free-Tier Quota erreicht. Bitte versuchen Sie es in einigen Minuten erneut.");
      } else {
        alert("Fehler beim Laden aus der Cloud: " + (msg || "Unbekannter Fehler"));
      }
    }
  };

  const handleUpdateHeroImages = (updated: Record<string, string>) => {
    setHeroImages(updated);
    syncHeroToFirestore({ heroImages: updated });
    triggerToast("Hero-Bilder aktualisiert & synchronisiert!");
  };

  const handleUpdateHeroVideos = (updated: Record<string, string>) => {
    setHeroVideos(updated);
    syncHeroToFirestore({ heroVideos: updated });
    triggerToast("Hero-Videos aktualisiert & synchronisiert!");
  };

  const handleUpdateProducts = (updatedProducts: Product[]) => {
    setProducts(updatedProducts);
    syncProductToFirestore({ products: updatedProducts });
    triggerToast("Produktkatalog aktualisiert & synchronisiert!");
  };

  const handleUpdateBlogPosts = (updatedPosts: BlogPost[]) => {
    setBlogPosts(updatedPosts);
    syncBlogToFirestore({ blogPosts: updatedPosts });
    triggerToast("Blogartikel synchronisiert!");
  };

  const handleUpdateReviews = (updatedReviews: Review[]) => {
    setReviews(updatedReviews);
    syncReviewToFirestore({ reviews: updatedReviews });
    triggerToast("Kundenstimmen synchronisiert!");
  };

  const handleUpdateCategories = (updatedCategories: Category[]) => {
    setCategories(updatedCategories);
    syncCategoryToFirestore({ categories: updatedCategories });
    triggerToast("Kategorien synchronisiert!");
  };

  const handleUpdateConfiguratorData = (updatedConfig: ConfiguratorData) => {
    setConfiguratorData(updatedConfig);
    syncConfigToFirestore({ configuratorData: updatedConfig });
    triggerToast("Konfiguration synchronisiert!");
  };

  const handleUpdateLogoImage = (url: string) => {
    setLogoImage(url);
    syncLogoToFirestore({ logoImage: url });
  };

  const handleUpdatePageSeo = (updated: Record<string, PageSeo>) => {
    setPageSeo(updated);
    syncToFirestore({ pageSeo: updated });
    triggerToast("SEO-Einstellungen gespeichert!");
    triggerToast("Logo Branding synchronisiert!");
  };

  const handleUpdateHomeVideos = (updated: HomeVideo[]) => {
    setHomeVideos(updated);
    syncToFirestore({ homeVideos: updated });
  };

  const handleUpdateHomeSeo = (updated: HomeSeo) => {
    setHomeSeo(updated);
    syncToFirestore({ homeSeo: updated });
    triggerToast("Startseiten-SEO gespeichert!");
  };

  const saveCartToStorage = (updatedCart: CartItem[]) => {
    try {
      localStorage.setItem("bewacht_vernetzt_cart", JSON.stringify(updatedCart));
    } catch (e) {}
  };

  const saveWishlistToStorage = (updatedWishlist: string[]) => {
    try {
      localStorage.setItem("bewacht_vernetzt_wishlist", JSON.stringify(updatedWishlist));
    } catch (e) {}
  };

  // Add to cart helper
  const handleAddToCart = (product: Product, colorOrQuantity?: string | number) => {
    const chosenColor = typeof colorOrQuantity === "string" 
      ? colorOrQuantity 
      : ((product.colors && product.colors[0]) || "Standard");
    const quantityToAdd = typeof colorOrQuantity === "number" ? colorOrQuantity : 1;

    // Funktionales Update: mehrere Aufrufe direkt hintereinander (NAS + Festplatten) gehen nicht verloren
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedColor === chosenColor
      );
      const updatedCart = existingIndex > -1
        ? prev.map((item, i) => (i === existingIndex ? { ...item, quantity: item.quantity + quantityToAdd } : item))
        : [...prev, { product, quantity: quantityToAdd, selectedColor: chosenColor }];
      saveCartToStorage(updatedCart);
      return updatedCart;
    });
    triggerToast(`${product.name} im Warenkorb!`);
  };

  // Update cart quantity
  const handleUpdateQuantity = (productId: string, change: number) => {
    const updatedCart = cart
      .map((item) => {
        if (item.product.id === productId) {
          const newQty = item.quantity + change;
          return { ...item, quantity: newQty };
        }
        return item;
      })
      .filter((item) => item.quantity > 0);

    setCart(updatedCart);
    saveCartToStorage(updatedCart);
  };

  // Remove single item from cart
  const handleRemoveItem = (productId: string) => {
    const updatedCart = cart.filter((item) => item.product.id !== productId);
    setCart(updatedCart);
    saveCartToStorage(updatedCart);
    triggerToast("Artikel entfernt.");
  };

  // Clear cart completely upon checkout success
  const handleClearCart = () => {
    setCart([]);
    saveCartToStorage([]);
  };

  // Toggle wishlist item
  const handleToggleWishlist = (id: string) => {
    let updatedWishlist = [...wishlist];
    const index = updatedWishlist.indexOf(id);
    const prod = products.find((p) => p.id === id);

    if (index > -1) {
      updatedWishlist.splice(index, 1);
      triggerToast(`${prod?.name || "Kamera"} von Wunschliste entfernt.`);
    } else {
      updatedWishlist.push(id);
      triggerToast(`${prod?.name || "Kamera"} auf Wunschliste gemerkt!`);
    }

    setWishlist(updatedWishlist);
    saveWishlistToStorage(updatedWishlist);
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Category selection navigation logic
  const getCategoryId = (name: string): string => {
    const norm = name.toLowerCase();
    if (norm.includes("nvr") || norm.includes("rekorder") || norm.includes("recorder")) return "nvr";
    if (norm.includes("hardware") || norm.includes("pc")) return "pc-hardware";
    if (norm.includes("netzwerk")) return "netzwerke";
    if (norm.includes("hotspot") || norm.includes("wireless")) return "hotspot";
    if (norm.includes("nas")) return "nas";
    if (norm.includes("kamera")) return "kameras";
    if (norm.includes("smart")) return "smarthome";
    return "pc-hardware";
  };

  const handleSelectCategory = (catName: string) => {
    const catId = getCategoryId(catName);
    setActiveCategoryId(catId);
    setSelectedCategory(catName);
    setCurrentPage("category");
    window.history.pushState(null, "", buildPath("category", catId));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigateProduct = (product: Product) => {
    if (!product) return;
    const slug = productSlug(product);
    setActiveProductSlug(slug);
    setCurrentPage("product");
    window.history.pushState(null, "", buildPath("product", undefined, slug));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Blog-Artikel öffnen -> eigene URL /blog/<slug> (Deep-Link/teilbar).
  const handleNavigateBlogPost = (post: BlogPost) => {
    if (!post) return;
    const slug = blogSlug(post);
    setActiveBlogSlug(slug);
    setCurrentPage("blogPost");
    window.history.pushState(null, "", buildPath("blogPost", undefined, slug));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Zurück zur Blog-Übersicht (/blog).
  const handleBackToBlog = () => {
    setActiveBlogSlug("");
    setCurrentPage("blog");
    window.history.pushState(null, "", buildPath("blog"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenCallbackWithTopic = (topicMsg?: string) => {
    if (topicMsg) {
      setCallbackTopic(topicMsg);
    }
    setIsCallbackOpen(true);
  };

  // Page navigation logic
  const handleNavigatePage = (page: PageKey, sectionId?: string) => {
    setCurrentPage(page);
    window.history.pushState(null, "", buildPath(page, activeCategoryId));
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (page === "home" && sectionId && sectionId !== "hero") {
      setTimeout(() => {
        scrollToSection(sectionId);
      }, 150);
    }
  };

  // Smooth scroll logic to anchor targets
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = (document.getElementById("main-header")?.offsetHeight || 80) + 12; // Höhe der Kopfzeile
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  const cartTotalItems = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotalPrice = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-600/10 selection:text-blue-600 flex flex-col justify-between">
      
      <a href="#inhalt" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#111216] focus:text-white focus:px-4 focus:py-3 focus:rounded-xl focus:font-semibold">Zum Inhalt springen</a>

      {/* Sticky Header with integrated Search, Cart and Callback triggers */}
      <Header
        cart={cart}
        wishlist={wishlist}
        onOpenCart={() => setIsCartOpen(true)}
        onAddToCart={handleAddToCart}
        scrollToSection={scrollToSection}
        onOpenCallback={() => handleOpenCallbackWithTopic()}
        products={products}
        onOpenAdmin={() => setIsAdminOpen(true)}
        currentPage={currentPage}
        onNavigatePage={handleNavigatePage}
        onSelectCategory={handleSelectCategory}
        selectedCategory={selectedCategory}
        activeCategoryId={currentPage === "category" ? activeCategoryId : undefined}
        logoImage={logoImage}
      />

      {/* Main Page Content */}
      <main id="inhalt" tabIndex={-1} className="flex-grow focus:outline-none">
        <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-slate-400 text-sm">Lädt…</div>}>
        {currentPage === "category" && !isKnownCategory(activeCategoryId, categories) ? (
          <div className="min-h-[60vh] max-w-3xl mx-auto px-4 py-20 text-center">
            <h1 className="font-display font-semibold text-3xl text-[#111216] mb-3">Seite nicht gefunden</h1>
            <p className="text-slate-600 mb-8">Diese Kategorie gibt es nicht (mehr). Hier geht es zu unseren Produkten:</p>
            <button onClick={() => handleNavigatePage("home")} className="inline-flex items-center gap-2 bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold px-6 min-h-12 rounded-full cursor-pointer">Zur Startseite</button>
          </div>
        ) : currentPage === "category" ? (
          <CategoryPage
            categoryId={activeCategoryId}
            category={categories.find((c) => categoryIdFromName(c.name) === activeCategoryId) || categories.find((c) => c.id === activeCategoryId)}
            products={products}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onBackToHome={() => handleNavigatePage("home")}
            onOpenCallback={handleOpenCallbackWithTopic}
            onSelectCategory={handleSelectCategory}
            onOpenProduct={handleNavigateProduct}
            configuratorData={configuratorData}
          />
        ) : currentPage === "product" ? (
          <ProductPage
            product={resolveProduct(products, activeProductSlug) || null}
            allProducts={products}
            dataConfirmed={dataConfirmed}
            onAddToCart={handleAddToCart}
            onBackToHome={() => handleNavigatePage("home")}
            onSelectCategory={handleSelectCategory}
            onOpenProduct={handleNavigateProduct}
            onOpenCallback={handleOpenCallbackWithTopic}
          />
        ) : currentPage === "impressum" ? (
          <ImpressumModal onBackToHome={() => handleNavigatePage("home")} />
        ) : currentPage === "datenschutz" ? (
          <DatenschutzModal onBackToHome={() => handleNavigatePage("home")} />
        ) : currentPage === "about" ? (
          <AboutUsModal onBackToHome={() => handleNavigatePage("home")} onOpenCallback={() => handleOpenCallbackWithTopic("Über uns - Beratung")} />
        ) : currentPage === "service" ? (
          <ServicePage services={configuratorData.serviceOptions || []} onBackToHome={() => handleNavigatePage("home")} />
        ) : currentPage === "kontakt" ? (
          <ContactPage onBackToHome={() => handleNavigatePage("home")} onOpenCallback={() => handleOpenCallbackWithTopic("Kontaktseite - Beratung")} />
        ) : currentPage === "home" ? (
          <>
            {/* Hero Banner with live stateful simulator */}
            <HomeHero
              homeH1={homeSeo.h1}
              onOpenCallback={() => handleOpenCallbackWithTopic()}
              scrollToSection={scrollToSection}
            />

            {/* Startseiten-Abschnitte (Redesign) */}
            <HomeSections
              categories={categories}
              products={products}
              blogPosts={blogPosts}
              onSelectCategory={handleSelectCategory}
              onOpenProduct={handleNavigateProduct}
              onAddToCart={handleAddToCart}
              onOpenBlogPage={() => handleNavigatePage("blog")}
              onOpenArticle={handleNavigateBlogPost}
              videos={homeVideos}
            />
          </>
        ) : currentPage === "blogPost" && !resolveBlogPost(blogPosts, activeBlogSlug) ? (
          dataConfirmed ? (
            // Artikel wirklich nicht gefunden (echte Daten geladen) -> 404 statt Uebersicht.
            <div className="min-h-[60vh] max-w-3xl mx-auto px-4 py-20 text-center">
              <h1 className="text-2xl font-black text-slate-900 mb-3">Artikel nicht gefunden</h1>
              <p className="text-slate-500 text-sm mb-8">Dieser Beitrag ist nicht mehr verfügbar oder der Link ist veraltet.</p>
              <button onClick={() => handleNavigatePage("blog")} className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-5 py-3 rounded-xl transition-all cursor-pointer">
                Zur Blog-Übersicht
              </button>
            </div>
          ) : (
            // Noch keine echten Daten -> Ladeanzeige (kein voreiliges 404/Uebersicht).
            <div className="min-h-[60vh] max-w-3xl mx-auto px-4 py-20 text-center">
              <div className="inline-block w-8 h-8 border-2 border-slate-300 border-t-[#C8102E] rounded-full animate-spin mb-4" />
              <p className="text-slate-500 text-sm">Beitrag wird geladen …</p>
            </div>
          )
        ) : (
          <>
            {/* Dedicated Standalone Blog Page */}
            <BlogSection
              blogPosts={blogPosts}
              activeSlug={activeBlogSlug}
              onOpenArticle={handleNavigateBlogPost}
              onCloseArticle={handleBackToBlog}
              onOpenCallback={() => handleOpenCallbackWithTopic()}
              onBackToHome={() => handleNavigatePage("home")}
            />
          </>
        )}
        </Suspense>
      </main>

      {/* Solid footer links columns */}
      <Footer 
        scrollToSection={scrollToSection} 
        onNavigatePage={handleNavigatePage} 
        onSelectCategory={handleSelectCategory}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenImpressum={() => handleNavigatePage("impressum")}
        onOpenDatenschutz={() => handleNavigatePage("datenschutz")}
        onOpenAbout={() => handleNavigatePage("about")}
        onOpenKontakt={() => handleNavigatePage("kontakt")}
        logoImage={logoImage}
      />

      {/* Slideable Checkout / Cart drawer */}
      {isCartOpen && (
        <Suspense fallback={null}>
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cart={cart}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
          />
        </Suspense>
      )}

      {/* Consultant callback form pop-up */}
      {isCallbackOpen && (
        <Suspense fallback={null}>
          <CallbackModal
            isOpen={isCallbackOpen}
            onClose={() => setIsCallbackOpen(false)}
            initialTopic={callbackTopic}
          />
        </Suspense>
      )}

      {/* Admin Panel Overlay Dashboard */}
      {isAdminOpen && (
        <Suspense fallback={null}>
          <AdminPanel
            isOpen={isAdminOpen}
            onClose={() => setIsAdminOpen(false)}
            products={products}
            onUpdateProducts={handleUpdateProducts}
            blogPosts={blogPosts}
            onUpdateBlogPosts={handleUpdateBlogPosts}
            reviews={reviews}
            onUpdateReviews={handleUpdateReviews}
            categories={categories}
            onUpdateCategories={handleUpdateCategories}
            configuratorData={configuratorData}
            onUpdateConfiguratorData={handleUpdateConfiguratorData}
            logoImage={logoImage}
            onUpdateLogoImage={handleUpdateLogoImage}
            pageSeo={pageSeo}
            onUpdatePageSeo={handleUpdatePageSeo}
            homeSeo={homeSeo}
            onUpdateHomeSeo={handleUpdateHomeSeo}
            homeVideos={homeVideos}
            onUpdateHomeVideos={handleUpdateHomeVideos}
            lastSyncedAt={lastSyncedAt}
            onRefreshFromCloud={handleRefreshFromCloud}
          />
        </Suspense>
      )}

      {/* Sticky Bottom Mobile Cart Floating Bar */}
      {cartTotalItems > 0 && (
        <div className="xl:hidden fixed bottom-6 left-4 right-4 bg-slate-950/95 backdrop-blur-md text-white py-3.5 px-4 rounded-2xl shadow-2xl border border-white/10 z-30 flex items-center justify-between animate-slideUp">
          <div className="flex items-center gap-3">
            <div className="relative p-2 bg-blue-600 rounded-xl">
              <ShoppingBag className="w-5 h-5 text-white" />
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartTotalItems}
              </span>
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs text-slate-400 font-bold uppercase leading-none">Mein Warenkorb</span>
              <span className="text-sm font-extrabold font-mono mt-1 text-blue-400">{formatPrice(cartTotalPrice)} €</span>
            </div>
          </div>
          
          <button
            onClick={() => setIsCartOpen(true)}
            className="bg-blue-600 text-white text-xs font-bold py-2.5 px-5 rounded-xl hover:bg-blue-700 transition-colors cursor-pointer flex items-center gap-1"
          >
            Ansehen
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}


      {/* Double Opt-In Confirmation Modal */}
      {doiConfirmedInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fadeIn" role="dialog" aria-modal="true" aria-labelledby="doi-title">
          <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl text-center space-y-4">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto ${doiConfirmedInfo.success ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-[#ab0310]"}`}>
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 id="doi-title" className="font-display text-2xl font-semibold text-[#111216]">
              {doiConfirmedInfo.success ? "Anmeldung bestätigt" : "Link ungültig"}
            </h3>
            <p className="text-[15px] text-slate-600 leading-relaxed">
              {doiConfirmedInfo.success ? (
                <>Danke! <strong className="text-[#111216]">{doiConfirmedInfo.email}</strong> ist jetzt für unseren Newsletter eingetragen. Eine Willkommens-E-Mail ist unterwegs.</>
              ) : doiConfirmedInfo.message}
            </p>
            <button
              onClick={() => setDoiConfirmedInfo(null)}
              className="w-full py-3 bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold rounded-[10px] transition-colors cursor-pointer"
            >
              Schließen
            </button>
          </div>
        </div>
      )}

      {/* Mini Applet Float Toast Alerts */}
      {/* Cookie-Consent-Banner (DSGVO) — GA startet erst nach Zustimmung */}
      <CookieConsent onOpenDatenschutz={() => handleNavigatePage("datenschutz")} />

      {toastMessage && (
        <div className="fixed bottom-24 right-6 z-50 bg-slate-900 text-white py-3 px-5 rounded-2xl shadow-2xl border border-slate-800 flex items-center gap-2.5 animate-fadeIn">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></div>
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
