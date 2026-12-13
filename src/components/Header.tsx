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
  Mail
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
  onNavigatePage?: (page: "home" | "blog" | "category" | "impressum" | "datenschutz" | "about" | "kontakt", sectionId?: string) => void;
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
  const menuBarItems = [
    { name: "PC-Hardware", type: "category", categoryName: "PC-Hardware" },
    { name: "Netzwerke", type: "category", categoryName: "Netzwerke" },
    { name: "Wireless", type: "category", categoryName: "Hotspot & Wireless-Lösungen" },
    { name: "NAS-Systeme", type: "category", categoryName: "NAS-Systeme" },
    { name: "IP-Kameras", type: "category", categoryName: "IP-Kameras" },
    { name: "Smart-Home", type: "category", categoryName: "Smart-Home" },
    { name: "Blog", type: "blog", categoryName: "" },
    { name: "Warenkorb", type: "cart", categoryName: "" },
  ];

  const CATEGORY_LINKS = [
    { label: "IP-Kameras", cat: "IP-Kameras", hint: "4K, KI-Erkennung, ohne Abo" },
    { label: "Netzwerk & WLAN", cat: "Netzwerke", hint: "WiFi 7, PoE-Switches, Gateways" },
    { label: "NAS & eigene Cloud", cat: "NAS-Systeme", hint: "Backups, Fotos, Aufzeichnung" },
    { label: "Smart Home", cat: "Smart-Home", hint: "Steckdosen, Licht, Türklingeln" },
    { label: "Hotspot & Richtfunk", cat: "Hotspot & Wireless-Lösungen", hint: "Gäste-WLAN, Funkbrücken" },
    { label: "PC-Hardware", cat: "PC-Hardware", hint: "Office- und Gaming-PCs" },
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
    `px-2.5 xl:px-3 py-2 rounded-lg text-[15px] xl:text-base font-normal whitespace-nowrap no-underline transition-colors cursor-pointer ${active ? "text-[#ab0310] bg-black/[.04]" : "text-[#111216] hover:bg-black/[.04]"}`;
  const goHome = (section: string) => {
    setIsMobileMenuOpen(false);
    if (onNavigatePage) onNavigatePage("home", section);
    else scrollToSection(section);
  };

  const renderSearchResults = () =>
    searchQuery.trim().length > 0 ? (
                  <div className="absolute right-0 mt-3 w-80 md:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 py-4 z-50 max-h-96 overflow-y-auto">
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
                        <p className="text-xs text-gray-400 mt-1">Suchen Sie nach 'Bullet', 'PTZ' oder 'Dome'</p>
                      </div>
                    )}
                  </div>
                ) : null;

  const menuItemHref = (item: typeof menuBarItems[0]): string => {
    if (item.type === "blog") return "/blog";
    if (item.type === "category") return "/kategorie/" + categoryIdFromName(item.categoryName);
    return "#";
  };

  const handleMenuItemClick = (item: typeof menuBarItems[0], e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setIsMobileMenuOpen(false);
    if (item.type === "category") {
      if (onSelectCategory) {
        onSelectCategory(item.categoryName);
      }
    } else if (item.type === "blog") {
      if (onNavigatePage) {
        onNavigatePage("blog");
      } else {
        scrollToSection("ratgeber");
      }
    } else if (item.type === "cart") {
      onOpenCart();
    }
  };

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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 md:py-0 md:h-9 flex flex-col md:flex-row md:items-center justify-between gap-1.5 md:gap-4">
            <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Persönlich vor Ort im Bezirk Steyr-Land</span>
            <span className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <a href="tel:+43725521100" className="flex items-center gap-1.5 py-2 md:py-0 hover:text-white"><Phone className="w-3.5 h-3.5" /> +43 7255 211 00</a>
              <a href="mailto:support@it-market.at" className="flex items-center gap-1.5 py-2 md:py-0 hover:text-white"><Mail className="w-3.5 h-3.5" /> support@it-market.at</a>
              <button onClick={() => setIsAccountOpen(true)} className="hidden md:flex items-center gap-1.5 hover:text-white cursor-pointer"><User className="w-3.5 h-3.5" /> {isLoggedIn ? userName : "Konto"}</button>
              <button onClick={onOpenAdmin} className="hidden md:flex items-center gap-1.5 text-white/50 hover:text-white cursor-pointer" title="Admin-Bereich öffnen"><Settings className="w-3.5 h-3.5" /> Admin</button>
            </span>
          </div>
        </div>
      <header id="main-header" data-hidden={hideBar ? "1" : undefined} className={`sticky top-0 z-40 w-full bg-white/80 backdrop-blur-xl backdrop-saturate-150 border-b border-black/5 transition-transform duration-200 ${hideBar ? "max-lg:-translate-y-full" : ""}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center gap-4 h-[68px] md:h-[76px] lg:h-20">
            {/* Logo */}
            <div
              onClick={() => handleNavClick("hero")}
              className="flex items-center cursor-pointer group py-1 shrink-0"
            >
              <Logo variant="dark" size="lg" showSubtitle={false} showText={false} logoImage={logoImage || "/logo-it-market.webp"} className="[&_img]:!h-12 md:[&_img]:!h-14 lg:[&_img]:!h-16 [&_img]:!rounded-none" />
            </div>

            {/* Hauptnavigation (Redesign): Leistungen, Produkte-Menü, Berater, Ratgeber, Über uns, Kontakt */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 ml-auto" aria-label="Hauptnavigation">
              {sectionMenu ? (
                <>
                  <a href="/" onClick={(e) => { e.preventDefault(); goHome("hero"); }} className={navLink(false)}>Startseite</a>
                  <a href={`#${sectionMenu[0][1]}`} onClick={(e) => { e.preventDefault(); jumpTo(sectionMenu[0][1]); }} className={navLink(false)}>{sectionMenu[0][0]}</a>
                </>
              ) : (
                <a href="/#kategorien" onClick={(e) => { e.preventDefault(); goHome("kategorien"); }} className={navLink(false)}>Leistungen</a>
              )}
              <div className="relative group">
                <button type="button" aria-haspopup="true" className={`${navLink(currentPage === "category")} inline-flex items-center gap-1`}>
                  Produkte <ChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
                </button>
                <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50">
                  <div className="w-[560px] grid grid-cols-2 gap-1 p-3 rounded-3xl bg-white/[.97] backdrop-blur-xl border border-black/5 shadow-[0_30px_60px_-25px_rgba(17,18,22,.35)]">
                    {CATEGORY_LINKS.map((c) => (
                      <a key={c.cat} href={"/kategorie/" + categoryIdFromName(c.cat)} onClick={(e) => { e.preventDefault(); onSelectCategory?.(c.cat); }}
                        className="flex flex-col gap-0.5 rounded-2xl px-4 py-3 hover:bg-black/[.04] no-underline">
                        <span className="font-display font-medium text-[15px] text-[#111216]">{c.label}</span>
                        <span className="text-sm text-slate-500">{c.hint}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
              {sectionMenu ? (
                <a href={`#${sectionMenu[1][1]}`} onClick={(e) => { e.preventDefault(); jumpTo(sectionMenu[1][1]); }} className={navLink(false)}>{sectionMenu[1][0]}</a>
              ) : (
                <>
                  <a href="/#konfigurator" onClick={(e) => { e.preventDefault(); goHome("konfigurator"); }} className={navLink(false)}>Kamera-Berater</a>
                  <a href="/blog" onClick={(e) => { e.preventDefault(); onNavigatePage ? onNavigatePage("blog") : scrollToSection("ratgeber"); }} className={navLink(currentPage === "blog")}>Ratgeber</a>
                  <a href="/ueber-uns" onClick={(e) => { e.preventDefault(); onNavigatePage?.("about"); }} className={navLink(currentPage === "about")}>Über uns</a>
                </>
              )}
              <a href="/kontakt" onClick={(e) => { e.preventDefault(); onNavigatePage?.("kontakt"); }} className={navLink(currentPage === "kontakt")}>Kontakt</a>
            </nav>

            {/* Actions Panel (Right) */}
            <div className="flex items-center gap-2 md:gap-4">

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
              <div ref={searchRef} className="relative lg:hidden">
                {isSearchOpen ? (
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-full px-3 py-1.5 w-60 md:w-80 transition-all duration-300">
                    <Search className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Kameras, Sets, Features..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-transparent border-none outline-none text-sm text-gray-800 w-full placeholder:text-gray-400"
                      autoFocus
                    />
                    <button 
                      onClick={() => { setIsSearchOpen(false); setSearchQuery(""); }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsSearchOpen(true)}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-gray-50 rounded-full transition-all duration-200 cursor-pointer"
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
                className="lg:hidden relative p-2 rounded-full text-slate-700 hover:text-[#111216] hover:bg-black/[.04] transition-colors cursor-pointer"
                aria-label={`Warenkorb öffnen${cartTotalItems ? `, ${cartTotalItems} Artikel` : ""}`}
              >
                <ShoppingBag className="w-5 h-5" />
                {cartTotalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-[#ab0310] text-white text-xs font-semibold flex items-center justify-center">{cartTotalItems}</span>
                )}
              </button>

              <button
                onClick={ctaClick}
                className="hidden lg:inline-flex items-center bg-[#ab0310] hover:bg-[#86020c] text-white font-display font-medium text-[15px] xl:text-base px-4 xl:px-6 h-12 rounded-lg transition-colors cursor-pointer whitespace-nowrap ml-2"
              >
                {sectionMenu ? "Beratung anfragen" : "Erstberatung anfragen"}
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
          <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 flex items-center gap-1 h-12 lg:h-[60px]">
            <nav className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-w-0" aria-label="Kategorien">
              {CATEGORY_LINKS.map((c) => {
                const active = currentPage === "category" && !!activeCategoryId && categoryIdFromName(c.cat) === activeCategoryId;
                return (
                  <a key={c.cat} href={"/kategorie/" + categoryIdFromName(c.cat)} onClick={(e) => { e.preventDefault(); onSelectCategory?.(c.cat); }}
                    aria-current={active ? "page" : undefined}
                    className={`whitespace-nowrap px-3 lg:px-3.5 py-2 rounded-lg text-sm lg:text-[15px] font-medium no-underline transition-colors ${active ? "text-[#ab0310] bg-black/[.04]" : "text-[#111216] hover:bg-black/[.04]"}`}>
                    {c.label}
                  </a>
                );
              })}
            </nav>
            <div ref={searchRef2} className="relative ml-auto hidden lg:block shrink-0">
              <label className="flex items-center gap-3 w-[230px] xl:w-[300px] h-12 px-5 rounded-full bg-black/[.06] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#5b3df5]/30 transition-colors">
                <Search className="w-[18px] h-[18px] text-slate-500 shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setIsSearchOpen(true); }}
                  onFocus={() => setIsSearchOpen(true)}
                  placeholder="Kamera, Switch, NAS …"
                  aria-label="Produkte suchen"
                  className="bg-transparent border-none outline-none text-[15px] text-[#111216] w-full placeholder:text-slate-500"
                />
              </label>
              {isSearchOpen && renderSearchResults()}
            </div>
            <button
              onClick={onOpenCart}
              className="relative ml-2 w-12 h-12 rounded-full hidden lg:flex items-center justify-center text-[#111216] hover:bg-black/[.06] transition-colors cursor-pointer"
              aria-label={`Warenkorb öffnen${cartTotalItems ? `, ${cartTotalItems} Artikel` : ""}`}
              title="Warenkorb"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartTotalItems > 0 && (
                <span className="absolute top-1 right-1 min-w-5 h-5 px-1 rounded-full bg-[#ab0310] text-white text-xs font-semibold flex items-center justify-center">{cartTotalItems}</span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden absolute inset-x-0 top-full bg-white border-b border-black/5 shadow-2xl z-40 max-h-[calc(100vh-7rem)] overflow-y-auto animate-fadeIn">
            <div className="px-4 pt-3 pb-8 space-y-2">
              {menuBarItems.map((item, idx) => {
                if (item.type === "cart") {
                  return (
                    <button
                      key={idx}
                      onClick={() => handleMenuItemClick(item)}
                      className="w-full text-left py-3.5 px-4 rounded-xl text-sm font-semibold transition-all flex justify-between items-center active:scale-[0.99] bg-blue-600 text-white shadow-md my-2"
                    >
                      <span className="flex items-center gap-2.5">
                        <ShoppingBag className="w-4 h-4" />
                        {item.name}
                      </span>
                      {cartTotalItems > 0 ? (
                        <span className="bg-white text-blue-600 text-xs font-extrabold px-2.5 py-1 rounded-full shadow-xs">
                          {cartTotalItems}
                        </span>
                      ) : (
                        <ChevronRight className="w-4 h-4 text-white/80" />
                      )}
                    </button>
                  );
                }
                return (
                  <a
                    key={idx}
                    href={menuItemHref(item)}
                    onClick={(e) => handleMenuItemClick(item, e)}
                    className="w-full text-left py-3.5 px-4 rounded-xl text-sm font-semibold transition-all flex justify-between items-center active:scale-[0.99] no-underline text-slate-800 hover:text-blue-600 hover:bg-blue-50 active:bg-blue-100"
                  >
                    <span className="flex items-center gap-2.5">
                      {item.name}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </a>
                );
              })}
              <div className="pt-4 border-t border-gray-100 flex flex-col gap-2 px-1">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAdmin();
                  }}
                  className="w-full bg-slate-900 text-white text-center py-3 rounded-xl text-xs font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 border border-slate-800 shadow-sm active:scale-95 cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-[#C8102E]" />
                  <span>Admin-Bereich öffnen</span>
                </button>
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
