import React from "react";
import { Facebook, Instagram, Linkedin, Youtube, Settings } from "lucide-react";
import { categoryIdFromName } from "../lib/slug";

interface FooterProps {
  scrollToSection: (id: string) => void;
  onNavigatePage?: (page: "home" | "blog" | "category" | "impressum" | "datenschutz" | "about" | "kontakt" | "service", sectionId?: string) => void;
  onSelectCategory?: (categoryName: string) => void;
  onOpenAdmin?: () => void;
  onOpenImpressum?: () => void;
  onOpenDatenschutz?: () => void;
  onOpenAbout?: () => void;
  onOpenKontakt?: () => void;
  logoImage?: string;
}

export default function Footer({ 
  scrollToSection, 
  onNavigatePage, 
  onSelectCategory,
  onOpenAdmin, 
  onOpenImpressum, 
  onOpenDatenschutz, 
  onOpenAbout, 
  onOpenKontakt,
  logoImage 
}: FooterProps) {
  
  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLinkClick = (targetId: string) => {
    if (targetId === "ratgeber") {
      if (onNavigatePage) {
        onNavigatePage("blog");
      } else {
        scrollToSection("ratgeber");
      }
    } else {
      if (onNavigatePage) {
        onNavigatePage("home", targetId);
      } else {
        scrollToSection(targetId);
      }
    }
  };

  const handleCategoryClick = (categoryName: string) => {
    if (onSelectCategory) {
      onSelectCategory(categoryName);
    } else if (onNavigatePage) {
      onNavigatePage("category");
    } else {
      scrollToSection("kategorien");
    }
  };

  const products = [
    { name: "IP-Kameras", categoryName: "IP-Kameras" },
    { name: "Netzwerk & WLAN", categoryName: "Netzwerke" },
    { name: "NAS & eigene Cloud", categoryName: "NAS-Systeme" },
    { name: "Smart Home", categoryName: "Smart-Home" },
    { name: "Hotspot & Richtfunk", categoryName: "Hotspot & Wireless-Lösungen" },
    { name: "PC-Hardware", categoryName: "PC-Hardware" },
  ];
  const go = (e: React.MouseEvent, fn: () => void) => { e.preventDefault(); fn(); };
  const link = "inline-block py-2.5 sm:py-1 hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer text-left";
  const social = [
    { href: "https://www.youtube.com/@BewachtVernetzt", label: "YouTube-Kanal bewacht und vernetzt", Icon: Youtube },
    { href: "https://www.facebook.com/bewachtundvernetzt", label: "Facebook-Seite", Icon: Facebook },
    { href: "https://www.instagram.com/support1085/", label: "Instagram", Icon: Instagram },
    { href: "https://www.linkedin.com/in/andreas-rettenegger-b026193aa/", label: "LinkedIn", Icon: Linkedin },
  ];

  return (
    <footer className="bg-black text-[#b9bac2] text-[16px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-10">
          <div>
            <a href="/" onClick={(e) => go(e, handleScrollToTop)} aria-label="IT-MARKET Startseite" className="inline-block">
              <img src="/logo-it-market-weiss.webp" alt="IT-MARKET" width={159} height={64} className="h-16 w-auto" />
            </a>
            <p className="mt-3.5 max-w-[36ch]">Shop und Montage-Service von IT-Service Rettenegger, Reichraming.</p>
            <div className="flex gap-2.5 mt-4">
              {social.map(({ href, label, Icon }) => (
                <a key={href} href={href} target="_blank" rel="noreferrer" aria-label={label}
                  className="grid place-items-center w-11 h-11 border border-[#2a2b33] rounded-[10px] text-[#b9bac2] hover:text-white hover:border-white/40 transition-colors">
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display font-medium text-white text-base mb-3">Produkte</h3>
            <ul className="grid gap-0.5">
              {products.map((p) => (
                <li key={p.name}><a href={"/kategorie/" + categoryIdFromName(p.categoryName)} onClick={(e) => go(e, () => handleCategoryClick(p.categoryName))} className={link}>{p.name}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display font-medium text-white text-base mb-3">Service</h3>
            <ul className="grid gap-0.5">
              <li><a href="/#kategorien" onClick={(e) => go(e, () => handleLinkClick("kategorien"))} className={link}>Beratung &amp; Montage</a></li>
              <li><a href="/pc-service/" onClick={(e) => go(e, () => onNavigatePage?.("service"))} className={link}>PC-Reparatur &amp; Service</a></li>
              <li><a href="/#konfigurator" onClick={(e) => go(e, () => handleLinkClick("konfigurator"))} className={link}>Kamera-Berater</a></li>
              <li><a href="/blog" onClick={(e) => go(e, () => handleLinkClick("ratgeber"))} className={link}>Blog</a></li>
              <li><a href="/ueber-uns" onClick={(e) => go(e, () => (onOpenAbout ? onOpenAbout() : onNavigatePage?.("about")))} className={link}>Über uns</a></li>
              <li><a href="/kontakt" onClick={(e) => go(e, () => (onOpenKontakt ? onOpenKontakt() : onNavigatePage?.("kontakt")))} className={link}>Kontakt</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display font-medium text-white text-base mb-3">Kontakt</h3>
            <ul className="grid gap-0.5">
              <li><a href="tel:+43725521100" className={link}>+43 7255 211 00</a></li>
              <li><a href="mailto:support@it-market.at" className={link}>support@it-market.at</a></li>
              <li>Reichraming, OÖ</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#222329] mt-10 pt-5 flex flex-col sm:flex-row justify-between gap-3 text-sm">
          <span>© {new Date().getFullYear()} IT-Service Rettenegger</span>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <a href="/impressum" onClick={(e) => go(e, () => (onOpenImpressum ? onOpenImpressum() : onNavigatePage?.("impressum")))} className={link}>Impressum</a>
            <span aria-hidden="true">·</span>
            <a href="/datenschutz" onClick={(e) => go(e, () => (onOpenDatenschutz ? onOpenDatenschutz() : onNavigatePage?.("datenschutz")))} className={link}>Datenschutz</a>
            <span aria-hidden="true">·</span>
            <button type="button" onClick={() => window.dispatchEvent(new Event("it-market:cookie-einstellungen"))} className={link}>Cookie-Einstellungen</button>
            {onOpenAdmin && (
              <>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={onOpenAdmin} className={`${link} inline-flex items-center gap-1 text-white/60`}><Settings className="w-3.5 h-3.5" /> Admin</button>
              </>
            )}
          </span>
        </div>
      </div>
    </footer>
  );
}
