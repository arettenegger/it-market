import React, { useState, useEffect, useRef } from "react";
import Logo from "./Logo";
import { 
  Shield, 
  Search, 
  User, 
  Heart, 
  ShoppingBag, 
  Menu, 
  X, 
  ChevronRight, 
  ChevronDown, 
  Flame, 
  Sparkles,
  CheckCircle,
  HelpCircle,
  Plus,
  Settings,
  Phone,
  MapPin,
  Mail,
  Camera,
  Wifi,
  HardDrive,
  Home as HomeIcon,
  Radio,
  Monitor,
  LayoutGrid,
  BookOpen,
  Users,
  ArrowRight,
  Wrench
} from "lucide-react";
import { Product, CartItem, formatPrice } from "../types";
import { categoryIdFromName } from "../lib/slug";

interface HeaderProps {
  cart: CartItem[];
  wishlist: string[];
  onOpenCart: () => void;
  onAddToCart: (product: Product, color: string) => void;
  scrollToSection: (id: string) => void;
  onOpenCallback: () => void;
  products: Product[];
  onOpenAdmin: () => void;
  currentPage?: string;
  onNavigatePage?: (page: "home" | "blog" | "category" | "impressum" | "datenschutz" | "about" | "kontakt" | "service", sectionId?: string) => void;
  onSelectCategory?: (categoryName: string) => void;
  selectedCategory?: string | null;
  activeCategoryId?: string;
  logoImage?: string;
}

export default function Header({
  cart,
  wishlist,
  onOpenCart,
  onAddToCart,
  scrollToSection,
  onOpenCallback,
  products,
  onOpenAdmin,
  currentPage = "home",
  onNavigatePage,
  onSelectCategory,
  selectedCategory,
  activeCategoryId,
  logoImage
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  // Handy: Kopfzeile beim Runterscrollen ausblenden, beim Hochscrollen wieder zeigen
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 160 || y < last - 6) setCompact(false);
      else if (y > last + 6) setCompact(true);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [isNarrow, setIsNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const u = () => setIsNarrow(mq.matches);
    u(); mq.addEventListener("change", u);
    return () => mq.removeEventListener("change", u);
  }, []);
  const hideBar = compact && isNarrow && !isMobileMenuOpen && !isSearchOpen;
  useEffect(() => {
    window.dispatchEvent(new Event("it-market:header-resize"));
  }, [hideBar]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [accountTab, setAccountTab] = useState<"login" | "register">("login");
  const [loginForm, setLoginForm] = useState({ email: "", password: "", name: "" });
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState("");

  const searchRef = useRef<HTMLDivElement>(null);
  const searchRef2 = useRef<HTMLDivElement>(null);

  // Total items in cart
  const cartTotalItems = cart.reduce((total, item) => total + item.quantity, 0);

  // Filter products based on search
  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(filtered);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, products]);

  // Close search when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!searchRef.current?.contains(event.target as Node) && !searchRef2.current?.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (accountTab === "login") {
      if (loginForm.email) {
        setIsLoggedIn(true);
        setUserName(loginForm.email.split("@")[0]);
        setIsAccountOpen(false);
        triggerToast("Erfolgreich eingeloggt!");
      }
    } else {
      if (loginForm.email && loginForm.name) {
        setIsLoggedIn(true);
        setUserName(loginForm.name);
        setIsAccountOpen(false);
        triggerToast("Registrierung erfolgreich!");
      }
    }
  };

  const triggerToast = (msg: string) => {
    setNotificationMsg(msg);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserName("");
    triggerToast("Erfolgreich abgemeldet.");
  };

  const handleNavClick = (id: string) => {
    if (id === "ratgeber") {
      if (onNavigatePage) {
        onNavigatePage("blog");
      } else {
        scrollToSection("ratgeber");
      }
    } else {
      if (onNavigatePage) {
        onNavigatePage("home", id);
      } else {
        scrollToSection(id);
      }
    }
  };

  // Explicitly requested 8 menu bar elements

  const CATEGORY_LINKS = [
    { label: "IP-Kameras", cat: "IP-Kameras", hint: "4K, KI-Erkennung, ohne Abo", icon: Camera },
    { label: "Netzwerk & WLAN", cat: "Netzwerke", hint: "WiFi 7, PoE-Switches, Gateways", icon: Wifi },
    { label: "NAS & eigene Cloud", cat: "NAS-Systeme", hint: "Backups, Fotos, Aufzeichnung", icon: HardDrive },
    { label: "Smart Home", cat: "Smart-Home", hint: "Steckdosen, Licht, Türklingeln", icon: HomeIcon },
    { label: "Hotspot & Richtfunk", cat: "Hotspot & Wireless-Lösungen", hint: "Gäste-WLAN, Funkbrücken", icon: Radio },
    { label: "PC-Hardware", cat: "PC-Hardware", hint: "Office- und Gaming-PCs", icon: Monitor },
  ];
  // Seitenmenü wie im Prototyp: Unterseiten zeigen Sprünge zu ihren eigenen Abschnitten.
  const SECTION_MENU: Record<string, [string, string][]> = {
    netzwerke: [["So funktioniert es", "aufbau"], ["Fragen", "faq"]],
    kameras: [["Stromversorgung", "strom"], ["Fragen", "faq"]],
    nas: [["Einsatz", "einsatz"], ["Vergleich", "vergleich"]],
    hotspot: [["Lösungen", "loesungen"], ["Richtfunk-Vergleich", "vergleich"]],
    smarthome: [["Was es kann", "einsatz"], ["Fragen", "faq"]],
    "smart-home": [["Was es kann", "einsatz"], ["Fragen", "faq"]],
    "pc-hardware": [["Service", "service"], ["PC-Vergleich", "vergleich"]],
  };
  const sectionMenu: [string, string][] | null =
    currentPage === "category" && activeCategoryId ? SECTION_MENU[activeCategoryId] || null
    : currentPage === "product" ? [["Technische Daten", "daten"], ["Alternativen", "alternativen"]]
    : currentPage === "blog" ? [["Artikel", "artikel"], ["PDF-Anleitungen", "anleitungen"]]
    : null;
  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const off = (document.getElementById("main-header")?.offsetHeight || 80) + 12;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: "smooth" });
  };
  const ctaClick = () => {
    if (sectionMenu && document.getElementById("beratung")) jumpTo("beratung");
    else onOpenCallback();
  };

  const navLink = (active: boolean) =>
    `relative px-2.5 xl:px-3 py-2.5 text-[15px] xl:text-base font-medium whitespace-nowrap no-underline transition-colors cursor-pointer after:absolute after:left-2.5 after:right-2.5 xl:after:left-3 xl:after:right-3 after:bottom-0.5 after:h-[2px] after:rounded-full after:bg-[#ab0310] after:origin-left after:transition-transform after:duration-200 ${active ? "text-[#ab0310] after:scale-x-100" : "text-[#111216] hover:text-[#ab0310] after:scale-x-0 hover:after:scale-x-100"}`;
  const MOBILE_LINKS: { label: string; icon: typeof Camera; href: string; active: boolean; go: () => void }[] = [
    { label: "Leistungen", icon: LayoutGrid, href: "/#kategorien", active: false, go: () => goHome("kategorien") },
    { label: "Kamera-Berater", icon: Sparkles, href: "/#konfigurator", active: false, go: () => goHome("konfigurator") },
    { label: "PC-Reparatur & Service", icon: Wrench, href: "/pc-service/", active: currentPage === "service", go: () => { setIsMobileMenuOpen(false); onNavigatePage?.("service"); } },
    { label: "Blog", icon: BookOpen, href: "/blog", active: currentPage === "blog", go: () => { setIsMobileMenuOpen(false); onNavigatePage ? onNavigatePage("blog") : scrollToSection("ratgeber"); } },
    { label: "Über uns", icon: Users, href: "/ueber-uns", active: currentPage === "about", go: () => { setIsMobileMenuOpen(false); onNavigatePage?.("about"); } },
    { label: "Kontakt", icon: Mail, href: "/kontakt", active: currentPage === "kontakt", go: () => { setIsMobileMenuOpen(false); onNavigatePage?.("kontakt"); } },
  ];
  const goHome = (section: string) => {
    setIsMobileMenuOpen(false);
    if (onNavigatePage) onNavigatePage("home", section);
    else scrollToSection(section);
  };

  const renderSearchResults = () =>
    searchQuery.trim().length > 0 ? (
                  <div className="absolute right-0 top-full mt-8 w-[min(90vw,24rem)] bg-white rounded-2xl shadow-2xl border border-gray-100 py-4 z-50 max-h-96 overflow-y-auto">
                    <div className="px-4 pb-2 border-b border-gray-50 flex justify-between items-center">
                      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                        Suchergebnisse ({searchResults.length})
                      </span>
                    </div>
                    {searchResults.length > 0 ? (
                      <div className="divide-y divide-gray-50">
                        {searchResults.map((product) => (
                          <div key={product.id} className="p-3 flex items-center justify-between hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center font-mono text-xs text-blue-600 font-bold p-1">
                                {product.category.substring(0, 3).toUpperCase()}
                              </div>
                              <div className="flex flex-col">
                                <span className="text-sm font-semibold text-gray-900 leading-tight">{product.name}</span>
                                <span className="text-xs text-gray-500 font-mono">{formatPrice(product.price)} €</span>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                onAddToCart(product, product.colors[0]);
                                triggerToast(`${product.name} hinzugefügt!`);
                              }}
                              className="p-2 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-600 hover:text-white transition-all cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-6 text-center text-gray-500">
                        <HelpCircle className="w-8 h-8 text-gray-300 mx-auto mb-2 animate-bounce" />
                        <p className="text-sm">Keine Produkte gefunden.</p>
                        <p className="text-xs text-gray-400 mt-1">Versuchen Sie z. B. „Reolink“, „Switch“ oder „NAS“.</p>
                      </div>
                    )}
                  </div>
                ) : null;

  return (
    <>
      {/* Toast Notification */}
      {showNotification && (
        <div className="fixed top-24 right-6 z-50 bg-gray-900 text-white py-3 px-5 rounded-xl shadow-xl flex items-center gap-3 border border-gray-800 animate-bounce">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-medium">{notificationMsg}</span>
        </div>
      )}

      {/* Sticky Premium Header */}
      {/* Infoband (Prototyp): Region links, Kontakt rechts */}
        <div role="complementary" aria-label="Kontakt und Region" className="bg-black text-white/80 text-[13px]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 md:h-9 flex flex-row items-center justify-between gap-4">
            <span className="hidden md:flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Persönlich vor Ort im Bezirk Steyr-Land</span>
            <span className="flex flex-1 md:flex-none justify-between md:justify-end items-center gap-x-5">
              <a href="tel:+43725521100" className="flex items-center gap-1.5 py-2 md:py-0 hover:text-white"><Phone className="w-3.5 h-3.5" /> +43 7255 211 00</a>
              <a href="mailto:support@it-market.at" className="flex items-center gap-1.5 py-2 md:py-0 hover:text-white"><Mail className="w-3.5 h-3.5" /> support@it-market.at</a>
              <button onClick={() => setIsAccountOpen(true)} className="hidden md:flex items-center gap-1.5 hover:text-white cursor-pointer"><User className="w-3.5 h-3.5" /> {isLoggedIn ? userName : "Konto"}</button>
            </span>
          </div>
        </div>
      <header id="main-header" data-hidden={hideBar ? "1" : undefined} className={`sticky top-0 z-40 w-full bg-white/[.97] backdrop-blur-xl backdrop-saturate-150 border-b border-black/5 transition-transform duration-200 ${hideBar ? "max-lg:-translate-y-full" : ""}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center gap-4 h-[68px] md:h-[76px] lg:h-20">
            {/* Logo */}
            <a
              href="/"
              aria-label="IT-MARKET – zur Startseite"
              onClick={(e) => { e.preventDefault(); handleNavClick("hero"); }}
              className="flex items-center cursor-pointer group py-1 shrink-0 no-underline"
            >
              <Logo variant="dark" size="lg" showSubtitle={false} showText={false} logoImage="/logo-it-market.webp" className="[&_img]:!h-12 md:[&_img]:!h-14 lg:[&_img]:!h-16 [&_img]:!rounded-none" />
            </a>

            {/* Hauptnavigation (Redesign): Leistungen, Produkte-Menü, Berater, Ratgeber, Über uns, Kontakt */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 ml-auto" aria-label="Hauptnavigation">
              <a href="/#kategorien" onClick={(e) => { e.preventDefault(); goHome("kategorien"); }} className={navLink(false)}>Leistungen</a>
              
              <div className="relative group">
                <button type="button" aria-haspopup="true" className={`${navLink(currentPage === "category")} inline-flex items-center gap-1`}>
                  Produkte <ChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
                </button>
                <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50">
                  <div className="w-[760px] grid grid-cols-[1fr_230px] gap-3 p-3 rounded-[28px] bg-white border border-black/[.06] shadow-[0_30px_70px_-25px_rgba(17,18,22,.35)]">
                    <div className="grid grid-cols-2 gap-1">
                      {CATEGORY_LINKS.map((c) => (
                        <a key={c.cat} href={"/kategorie/" + categoryIdFromName(c.cat)} onClick={(e) => { e.preventDefault(); onSelectCategory?.(c.cat); }}
                          className="group/item flex items-start gap-3.5 rounded-2xl p-3 hover:bg-[#fdf0f1]/70 no-underline transition-colors">
                          <span className="grid place-items-center w-11 h-11 rounded-xl bg-[#fdf0f1] text-[#ab0310] shrink-0 group-hover/item:bg-[#ab0310] group-hover/item:text-white transition-colors">
                            <c.icon className="w-[22px] h-[22px]" strokeWidth={1.7} />
                          </span>
                          <span className="flex flex-col gap-0.5 pt-0.5">
                            <span className="font-display font-semibold text-[15px] text-[#111216]">{c.label}</span>
                            <span className="text-sm text-slate-500 leading-snug">{c.hint}</span>
                          </span>
                        </a>
                      ))}
                    </div>
                    <a href="/#konfigurator" onClick={(e) => { e.preventDefault(); goHome("konfigurator"); }}
                      className="glow-dark relative overflow-hidden rounded-[20px] p-5 text-white flex flex-col no-underline">
                      <Sparkles className="w-6 h-6 text-[#ff8a95]" />
                      <span className="font-display font-semibold text-lg leading-snug mt-3">Unsicher, was passt?</span>
                      <span className="text-sm text-[#d4d5dc] mt-1.5 leading-relaxed">Drei kurze Fragen – der Kamera-Berater zeigt eine erste Empfehlung.</span>
                      <span className="mt-auto pt-4 inline-flex items-center gap-1.5 font-display font-medium text-[15px]">Berater starten <ArrowRight className="w-4 h-4" /></span>
                    </a>
                  </div>
                </div>
              </div>
                <>
                  <a href="/#konfigurator" onClick={(e) => { e.preventDefault(); goHome("konfigurator"); }} className={navLink(false)}>Kamera-Berater</a>
                  <a href="/ueber-uns" onClick={(e) => { e.preventDefault(); onNavigatePage?.("about"); }} className={navLink(currentPage === "about")}>Über uns</a>
                </>
              
              <a href="/kontakt" onClick={(e) => { e.preventDefault(); onNavigatePage?.("kontakt"); }} className={navLink(currentPage === "kontakt")}>Kontakt</a>
            </nav>

            {/* Actions Panel (Right) */}
            <div className="flex items-center gap-1 md:gap-2">

              {/* Telefon – kleines Icon nur auf Handys (Nummer steht oben im Info-Band) */}
              <a
                href="tel:+43725521100"
                className="md:hidden w-10 h-10 grid place-items-center rounded-full text-[#ab0310] hover:bg-black/[.04] transition-colors"
                aria-label="Anrufen: +43 7255 211 00"
                title="Jetzt anrufen"
              >
                <Phone className="w-5 h-5" />
              </a>

              {/* Suche (nur bis lg; ab xl in der Kategorie-Leiste) */}
              <div ref={searchRef} className="relative">
                {isSearchOpen ? (
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 z-50 flex items-center bg-white border border-black/10 shadow-[0_12px_30px_-12px_rgba(17,18,22,.3)] rounded-full px-4 h-12 w-[min(82vw,380px)] focus-within:border-[#ab0310]/50 focus-within:ring-[3px] focus-within:ring-[#fbe3e6]">
                    <Search className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Kamera, Switch, NAS …"
                      aria-label="Produkte suchen"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-transparent border-none outline-none focus:outline-none focus-visible:outline-none text-base text-[#111216] w-full placeholder:text-slate-500"
                      autoFocus
                    />
                    <button 
                      onClick={() => { setIsSearchOpen(false); setSearchQuery(""); }}
                      className="grid place-items-center w-9 h-9 -mr-2 rounded-full text-slate-500 hover:text-[#111216] hover:bg-black/[.05] cursor-pointer"
                      aria-label="Suche schließen"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsSearchOpen(true)}
                    className="grid place-items-center w-11 h-11 text-[#111216] hover:text-[#ab0310] hover:bg-black/[.05] rounded-full transition-colors cursor-pointer"
                    aria-label="Suche öffnen"
                  >
                    <Search className="w-5 h-5" />
                  </button>
                )}

                {/* Instant Search Results Dropdown */}
                {isSearchOpen && renderSearchResults()}
              </div>

              {/* Account / User Button */}
              <button
                onClick={() => setIsAccountOpen(true)}
                className={`md:hidden p-2 rounded-full transition-all duration-200 cursor-pointer ${
                  isLoggedIn ? "text-[#ab0310] bg-[#ab0310]/[.07]" : "text-slate-600 hover:text-[#111216] hover:bg-black/[.04]"
                }`}
                aria-label="Konto öffnen"
              >
                <User className="w-5 h-5" />
              </button>

              {/* Warenkorb (Angebotsanfrage) */}
              <button
                onClick={onOpenCart}
                className="relative grid place-items-center w-11 h-11 rounded-full text-[#111216] hover:text-[#ab0310] hover:bg-black/[.05] transition-colors cursor-pointer"
                aria-label={`Warenkorb öffnen${cartTotalItems ? `, ${cartTotalItems} Artikel` : ""}`}
              >
                <ShoppingBag className="w-5 h-5" />
                {cartTotalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-[#ab0310] text-white text-xs font-semibold flex items-center justify-center">{cartTotalItems}</span>
                )}
              </button>

              <button
                onClick={ctaClick}
                className="group/cta hidden lg:inline-flex shrink-0 items-center gap-2 bg-[#ab0310] hover:bg-[#86020c] text-white font-display font-medium text-[15px] xl:text-base pl-5 pr-4 xl:pl-6 xl:pr-5 h-12 rounded-full shadow-[0_10px_24px_-12px_rgba(171,3,16,.7)] transition-colors cursor-pointer whitespace-nowrap ml-2"
              >
                <span className="xl:hidden">Erstberatung</span><span className="hidden xl:inline">Erstberatung anfragen</span> <ArrowRight className="w-4 h-4 transition-transform group-hover/cta:translate-x-0.5" />
              </button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden w-11 h-11 grid place-items-center border border-black/10 rounded-[10px] text-[#111216] hover:bg-black/[.04] transition-colors cursor-pointer"
                aria-label="Menü umschalten"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Kategorie-Leiste mit Suche und Warenkorb (Desktop) */}
        <div className="border-t border-black/5 lg:border-t-0">
          <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-6 xl:px-8 flex items-center gap-1 h-12 lg:h-14">
            <nav className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-w-0 pr-10 xl:pr-0 [mask-image:linear-gradient(to_right,#000_82%,transparent)] xl:[mask-image:none]" aria-label="Kategorien">
              {CATEGORY_LINKS.map((c) => {
                const active = currentPage === "category" && !!activeCategoryId && categoryIdFromName(c.cat) === activeCategoryId;
                return (
                  <a key={c.cat} href={"/kategorie/" + categoryIdFromName(c.cat)} onClick={(e) => { e.preventDefault(); onSelectCategory?.(c.cat); }}
                    aria-current={active ? "page" : undefined}
                    className={`group/cat inline-flex items-center gap-2 whitespace-nowrap px-3 xl:px-3.5 h-9 lg:h-10 rounded-full text-sm xl:text-[15px] font-medium no-underline transition-colors ${active ? "text-[#ab0310] bg-[#fdf0f1]" : "text-[#111216] hover:bg-black/[.05]"}`}>
                    <c.icon className={`w-4 h-4 lg:w-[18px] lg:h-[18px] shrink-0 lg:max-xl:hidden transition-colors ${active ? "text-[#ab0310]" : "text-slate-500 group-hover/cat:text-[#ab0310]"}`} strokeWidth={1.8} aria-hidden="true" />
                    {c.label}
                  </a>
                );
              })}
              <span className="w-px h-5 bg-black/10 mx-1.5 shrink-0" aria-hidden="true" />
              <a href="/pc-service/" onClick={(e) => { e.preventDefault(); setIsMobileMenuOpen(false); onNavigatePage?.("service"); }}
                aria-current={currentPage === "service" ? "page" : undefined}
                className={`group/cat inline-flex items-center gap-2 whitespace-nowrap px-3 xl:px-3.5 h-9 lg:h-10 rounded-full text-sm xl:text-[15px] font-medium no-underline transition-colors ${currentPage === "service" ? "text-[#ab0310] bg-[#fdf0f1]" : "text-[#111216] hover:bg-black/[.05]"}`}>
                <Wrench className={`w-4 h-4 lg:w-[18px] lg:h-[18px] shrink-0 lg:max-xl:hidden transition-colors ${currentPage === "service" ? "text-[#ab0310]" : "text-slate-500 group-hover/cat:text-[#ab0310]"}`} strokeWidth={1.8} aria-hidden="true" />
                PC-Service
              </a>
              <a href="/blog" onClick={(e) => { e.preventDefault(); setIsMobileMenuOpen(false); onNavigatePage ? onNavigatePage("blog") : scrollToSection("ratgeber"); }}
                aria-current={currentPage === "blog" ? "page" : undefined}
                className={`group/cat inline-flex items-center gap-2 whitespace-nowrap px-3 xl:px-3.5 h-9 lg:h-10 rounded-full text-sm xl:text-[15px] font-medium no-underline transition-colors ${currentPage === "blog" ? "text-[#ab0310] bg-[#fdf0f1]" : "text-[#111216] hover:bg-black/[.05]"}`}>
                <BookOpen className={`w-4 h-4 lg:w-[18px] lg:h-[18px] shrink-0 lg:max-xl:hidden transition-colors ${currentPage === "blog" ? "text-[#ab0310]" : "text-slate-500 group-hover/cat:text-[#ab0310]"}`} strokeWidth={1.8} aria-hidden="true" />
                Blog
              </a>
            </nav>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden absolute inset-x-0 top-full bg-white border-b border-black/5 shadow-2xl z-40 max-h-[calc(100dvh-7rem)] overflow-y-auto animate-fadeIn">
            <div className="px-4 pt-4 pb-6">
              <p className="px-1 text-sm font-semibold text-slate-500">Produkte</p>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {CATEGORY_LINKS.map((c) => {
                  const active = currentPage === "category" && !!activeCategoryId && categoryIdFromName(c.cat) === activeCategoryId;
                  return (
                    <a key={c.cat} href={"/kategorie/" + categoryIdFromName(c.cat)} onClick={(e) => { e.preventDefault(); setIsMobileMenuOpen(false); onSelectCategory?.(c.cat); }}
                      className={`flex flex-col gap-2 rounded-2xl p-3.5 border no-underline transition-colors ${active ? "border-[#ab0310]/30 bg-[#fdf0f1]" : "border-black/[.07] active:bg-black/[.04]"}`}>
                      <span className="grid place-items-center w-10 h-10 rounded-xl bg-[#fdf0f1] text-[#ab0310]"><c.icon className="w-5 h-5" strokeWidth={1.8} /></span>
                      <span className="font-display font-semibold text-[15px] leading-tight text-[#111216]">{c.label}</span>
                    </a>
                  );
                })}
              </div>
              <nav className="mt-5 border-t border-black/[.07] pt-2" aria-label="Menü">
                {MOBILE_LINKS.map((l) => (
                  <a key={l.label} href={l.href} onClick={(e) => { e.preventDefault(); l.go(); }}
                    className={`flex items-center gap-3.5 px-1 min-h-[52px] border-b border-black/[.05] last:border-b-0 no-underline ${l.active ? "text-[#ab0310]" : "text-[#111216]"}`}>
                    <l.icon className={`w-5 h-5 ${l.active ? "text-[#ab0310]" : "text-slate-500"}`} strokeWidth={1.8} aria-hidden="true" />
                    <span className="font-display font-medium text-base flex-1">{l.label}</span>
                    <ChevronRight className="w-4 h-4 text-slate-300" aria-hidden="true" />
                  </a>
                ))}
              </nav>
              <div className="grid gap-2 mt-4">
                <button onClick={() => { setIsMobileMenuOpen(false); onOpenCallback(); }}
                  className="w-full min-h-12 rounded-full bg-[#ab0310] hover:bg-[#86020c] text-white font-display font-medium inline-flex items-center justify-center gap-2 cursor-pointer">
                  Erstberatung anfragen <ArrowRight className="w-4 h-4" />
                </button>
                <a href="tel:+43725521100" className="w-full min-h-12 rounded-full border border-black/10 text-[#111216] font-display font-medium inline-flex items-center justify-center gap-2 no-underline">
                  <Phone className="w-4 h-4 text-[#ab0310]" /> +43 7255 211 00
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Account Modal Dialog Simulation */}
      {isAccountOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-fadeIn">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-bold text-gray-900 font-display">Ihr Kundenkonto</h3>
              </div>
              <button onClick={() => setIsAccountOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-50 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {isLoggedIn ? (
              <div className="p-6 text-center">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-gray-900">Willkommen zurück, {userName}!</h4>
                <p className="text-xs text-gray-500 mt-1">Ihr Kundenkonto ist aktiv und verifiziert.</p>
                <div className="mt-6 space-y-2">
                  <button className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all">
                    Bestellungen ansehen
                  </button>
                  <button onClick={handleLogout} className="w-full bg-gray-50 hover:bg-red-50 hover:text-red-600 text-gray-700 py-2.5 rounded-xl text-sm font-semibold transition-all">
                    Abmelden
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6">
                <div className="flex bg-gray-50 rounded-xl p-1 mb-6">
                  <button
                    onClick={() => setAccountTab("login")}
                    className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                      accountTab === "login" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Einloggen
                  </button>
                  <button
                    onClick={() => setAccountTab("register")}
                    className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                      accountTab === "register" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Konto erstellen
                  </button>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                  {accountTab === "register" && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Vollständiger Name</label>
                      <input
                        type="text"
                        required
                        value={loginForm.name}
                        onChange={(e) => setLoginForm({ ...loginForm, name: e.target.value })}
                        placeholder="z.B. Max Mustermann"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:border-blue-500 focus:bg-white outline-none transition-all"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">E-Mail Adresse</label>
                    <input
                      type="email"
                      required
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      placeholder="name@firma.de"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:border-blue-500 focus:bg-white outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Passwort</label>
                    <input
                      type="password"
                      required
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:border-blue-500 focus:bg-white outline-none transition-all"
                    />
                  </div>

                  <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all shadow-md shadow-blue-500/10 mt-6">
                    {accountTab === "login" ? "Jetzt anmelden" : "Registrieren & Abschicken"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
