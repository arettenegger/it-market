import React, { useState, useEffect } from "react";
import { requestDoubleOptIn } from "../lib/newsletterService";
import { 
  ArrowRight,
  BookOpen, 
  Search, 
  Clock, 
  User, 
  Calendar, 
  Tag, 
  ChevronRight, 
  X, 
  Share2, 
  CheckCircle,
  Sparkles,
  ShieldAlert,
  Folder,
  FolderOpen,
  Hash,
  Newspaper,
  PhoneCall,
  Send,
  Filter,
  RotateCcw,
  ArrowLeft,
  FileText,
  Download
} from "lucide-react";
import { BlogPost, isBlogPostLive } from "../types";
import { blogSlug, resolveBlogPost } from "../lib/slug";

interface BlogSectionProps {
  blogPosts: BlogPost[];
  /** Aktuell per URL geöffneter Artikel-Slug (/blog/<slug>). Leer = Übersicht. */
  activeSlug?: string;
  /** Öffnet einen Artikel (aktualisiert die URL im Eltern-Component). */
  onOpenArticle?: (post: BlogPost) => void;
  /** Zurück zur Blog-Übersicht (aktualisiert die URL). */
  onCloseArticle?: () => void;
  onOpenCallback?: () => void;
  onBackToHome?: () => void;
}

interface QuickStartGuide {
  id: string;
  title: string;
  category: string;
  fileSize: string;
  pages: string;
  description: string;
  version: string;
  steps: string[];
}

const QUICK_START_GUIDES: QuickStartGuide[] = [
  {
    id: "qs-poe",
    title: "PoE-Kamera & NVR Plug & Play Direktanschluss",
    category: "IP-Kameras",
    fileSize: "2.4 MB",
    pages: "4 Seiten",
    version: "Rev. 2026/2",
    description: "Schritt-für-Schritt Anleitung für die Verkabelung, PoE-Switch Kopplung und Erstinbetriebnahme von 4K Bullet- und Dome-Kameras.",
    steps: [
      "1. Netzwerkkabel (Cat.6 oder höher) vom PoE-Port des NVR oder PoE-Switches zur Kamera verlegen.",
      "2. Kamera einschalten und auf automatische IP-Zuweisung durch DHCP (Standard) warten.",
      "3. Am NVR oder über die CMS-Software das Gerät per Seriennummer hinzufügen.",
      "4. Administrator-Passwort festlegen und Aufzeichnungsmodus (24/7 oder Bewegungserkennung) aktivieren."
    ]
  },
  {
    id: "qs-wifi",
    title: "WLAN IP-Kamera Erstinbetriebnahme & App-Kopplung",
    category: "Smart Home",
    fileSize: "1.8 MB",
    pages: "3 Seiten",
    version: "Rev. 2026/1",
    description: "Leitfaden für die drahtlose Einbindung von WLAN-Überwachungskameras ins 2.4/5 GHz Heimnetzwerk.",
    steps: [
      "1. Kamera mit dem mitgelieferten Netzteil an den Strom anschließen und auf den Start-Signalton warten.",
      "2. Security App öffnen und 'Gerät hinzufügen' (+ Symbol) wählen.",
      "3. Den QR-Code auf der Kamerarückseite scannen und das WLAN-Passwort eingeben.",
      "4. Den angezeigten QR-Code der App im Abstand von 20cm vor das Kameraobjektiv halten, bis der Verbindungston ertönt."
    ]
  },
  {
    id: "qs-ptz",
    title: "PTZ-Kamera Deckenmontage & 360° Tracking Kalibrierung",
    category: "IP-Kameras",
    fileSize: "3.5 MB",
    pages: "6 Seiten",
    version: "Rev. 2026/3",
    description: "Professionelle Montageanleitung für schwenk- und neigbare PTZ-Kameras mit optischem Zoom und KI-Autotracking.",
    steps: [
      "1. Montageplatte mit der mitgelieferten Bohrschablone an einer stabilen Decke oder Wand befestigen.",
      "2. PTZ-Kamera einrasten und mit Sicherheitskabel gegen Herabfallen sichern.",
      "3. Stromversorgung (PoE+ 802.3at) und Netzwerk anschließen.",
      "4. Über das Web-Interface den PTZ-Nullpunkt kalibrieren und die KI-Tracking-Zonen festlegen."
    ]
  },
  {
    id: "qs-dsgvo",
    title: "DSGVO-konforme Ausrichtung & Privatzonen-Maskierung",
    category: "Rechtliches",
    fileSize: "1.1 MB",
    pages: "2 Seiten",
    version: "Rev. 2026/2",
    description: "Checkliste und technische Anleitung zur korrekten Ausrichtung von Kameras und zum Einrichten von Privatzonenmasken.",
    steps: [
      "1. Prüfen Sie, dass ausschließlich privates Eigentum (Haus, Hof, Einfahrt) erfasst wird.",
      "2. Öffnen Sie die Kamera-Konfiguration im Browser unter 'Bild-Einstellungen' -> 'Privatzone'.",
      "3. Markieren Sie öffentliche Gehwege, Straßen oder Nachbargrundstücke mit schwarzen Sperrzonen.",
      "4. Bringen Sie das offizielle Videoüberwachungs-Hinweisschild gut sichtbar im Eingangsbereich an."
    ]
  },
  {
    id: "qs-nas",
    title: "NAS Langzeit-Aufzeichnung & VPN Fernzugriff",
    category: "NAS-Systeme",
    fileSize: "4.2 MB",
    pages: "5 Seiten",
    version: "Rev. 2026/4",
    description: "Anleitung zur Einrichtung von Netzwerkspeichern (NAS) als Aufzeichnungsserver und sicherer WireGuard VPN-Verbindung.",
    steps: [
      "1. NAS-System im gleichen lokalen Netzwerk anschließen und Surveillance Station / NVR Software öffnen.",
      "2. IP-Kameras im lokalen Subnetz automatisch erkennen lassen und ONVIF-Zugangsdaten hinterlegen.",
      "3. Speicher-Raid (z.B. RAID 1 Spiegelung) für höchste Ausfallsicherheit einrichten.",
      "4. WireGuard VPN auf dem Router aktivieren, um von unterwegs sicher und verschlüsselt auf den Live-Stream zuzugreifen."
    ]
  }
];

// Helper to render inline formatting like **bold** and [link](url)
const parseInlineFormatting = (text: string) => {
  if (!text) return text;
  
  const parts = text.split(/(\*\*.*?\*\*|\[.*?\]\((?:https?:\/\/|\/)[^\s\)]+\))/g);

  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }

    const linkMatch = part.match(/^\[(.*?)\]\(((?:https?:\/\/|\/)[^\s\)]+)\)$/);
    if (linkMatch) {
      const href = linkMatch[2];
      const isInternal = href.startsWith("/");
      return (
        <a
          key={i}
          href={href}
          {...(isInternal ? {} : { target: "_blank", rel: "noopener noreferrer" })}
          className="text-blue-600 font-semibold underline hover:text-blue-800 transition-colors"
        >
          {linkMatch[1]}
        </a>
      );
    }
    
    return part;
  });
};

// Main function to parse article content and render formatted text, headings, and embedded images
const renderFormattedContent = (rawContent: string) => {
  if (!rawContent) return null;

  const normalized = rawContent.replace(/\r\n/g, "\n");
  const blocks = normalized.split(/\n\n+/);

  return blocks.map((block, blockIdx) => {
    const trimmed = block.trim();
    if (!trimmed) return null;

    // 1. Markdown Image: ![alt text](https://url...)
    const mdImgMatch = trimmed.match(/^!\[(.*?)\]\((https?:\/\/[^\s\)]+)\)$/i) || trimmed.match(/!\[(.*?)\]\((https?:\/\/[^\s\)]+)\)/i);
    if (mdImgMatch && (trimmed.startsWith("!") || mdImgMatch[0] === trimmed)) {
      const altText = mdImgMatch[1] || "";
      const imgUrl = mdImgMatch[2].trim();
      return (
        <figure key={blockIdx} className="my-6 space-y-2">
          <div className="rounded-2xl overflow-hidden border border-slate-200/80 shadow-md bg-slate-950 group">
            <img 
              src={imgUrl} 
              alt={altText || "Artikel Bild"} 
              className="w-full max-h-[550px] object-cover hover:scale-[1.01] transition-transform duration-500"
              loading="lazy" decoding="async" referrerPolicy="no-referrer"
              onError={(e) => {
                console.warn("Image load error:", imgUrl);
              }}
            />
          </div>
          {altText && altText !== "Cover" && altText !== "Titelbild" && (
            <figcaption className="text-center text-xs text-slate-500 font-medium italic">
              {altText}
            </figcaption>
          )}
        </figure>
      );
    }

    // 2. HTML <img> tag
    const htmlImgMatch = trimmed.match(/<img\s+[^>]*src=["']([^"']+)["'][^>]*\/?>/i);
    if (htmlImgMatch && (trimmed.startsWith("<img") || htmlImgMatch[0] === trimmed)) {
      const imgUrl = htmlImgMatch[1].trim();
      const altMatch = trimmed.match(/alt=["']([^"']*)["']/i);
      const altText = altMatch ? altMatch[1] : "";
      return (
        <figure key={blockIdx} className="my-6 space-y-2">
          <div className="rounded-2xl overflow-hidden border border-slate-200/80 shadow-md bg-slate-950">
            <img 
              src={imgUrl} 
              alt={altText || "Artikel Bild"} 
              className="w-full max-h-[550px] object-cover"
              loading="lazy" decoding="async" referrerPolicy="no-referrer"
            />
          </div>
          {altText && (
            <figcaption className="text-center text-xs text-slate-500 font-medium italic">
              {altText}
            </figcaption>
          )}
        </figure>
      );
    }

    // 2b. YouTube-Video: eigenständige YouTube-URL auf eigener Zeile -> responsives Embed
    const ytMatch = trimmed.match(/^https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/i);
    if (ytMatch && !/\s/.test(trimmed)) {
      const vid = ytMatch[1];
      return (
        <figure key={blockIdx} className="my-6">
          <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 shadow-md bg-slate-950" style={{ paddingBottom: "56.25%" }}>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${vid}`}
              title="YouTube-Video"
              className="absolute inset-0 h-full w-full"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </figure>
      );
    }

    // 3. Standalone Image URL on its own line/block
    const isStandaloneUrl = /^https?:\/\/[^\s]+$/i.test(trimmed);
    const isImageFile = /\.(jpg|jpeg|png|webp|gif|svg)(\?[^\s]*)?$/i.test(trimmed);
    const isKnownImageHost = trimmed.includes("firebasestorage.googleapis.com") || 
                            trimmed.includes("images.unsplash.com") || 
                            trimmed.includes("supabase.co") || 
                            trimmed.includes("cloudinary.com");

    if (isStandaloneUrl && (isImageFile || isKnownImageHost)) {
      return (
        <figure key={blockIdx} className="my-6">
          <div className="rounded-2xl overflow-hidden border border-slate-200/80 shadow-md bg-slate-950">
            <img 
              src={trimmed} 
              alt="Artikel Bild" 
              className="w-full max-h-[550px] object-cover"
              loading="lazy" decoding="async" referrerPolicy="no-referrer"
            />
          </div>
        </figure>
      );
    }

    // 4. Headings
    if (trimmed.startsWith("# ")) {
      return (
        <h1 key={blockIdx} className="text-2xl font-extrabold font-display text-slate-900 pt-4 pb-1 border-b border-slate-100">
          {trimmed.replace(/^#\s+/, "")}
        </h1>
      );
    }

    if (trimmed.startsWith("## ")) {
      return (
        <h2 key={blockIdx} className="text-xl font-bold font-display text-slate-900 pt-4 pb-1">
          {trimmed.replace(/^##\s+/, "")}
        </h2>
      );
    }

    if (trimmed.startsWith("### ")) {
      return (
        <h3 key={blockIdx} className="text-lg font-bold font-display text-slate-900 pt-3">
          {trimmed.replace(/^###\s+/, "")}
        </h3>
      );
    }

    if (trimmed.startsWith("#### ")) {
      return (
        <h4 key={blockIdx} className="text-base font-bold text-slate-900 pt-2">
          {trimmed.replace(/^####\s+/, "")}
        </h4>
      );
    }

    // 4b. Markdown-Tabelle ( | Spalte | Spalte | mit Trennzeile ---|--- )
    const tblLines = trimmed.split("\n").map((l) => l.trim()).filter(Boolean);
    const isTable =
      tblLines.length >= 2 &&
      tblLines[0].includes("|") &&
      /^\|?[\s:|-]*-[\s:|-]*\|?$/.test(tblLines[1]) &&
      tblLines[1].includes("-");
    if (isTable) {
      const parseRow = (line: string) => {
        const cells = line.split("|").map((c) => c.trim());
        if (cells.length && cells[0] === "") cells.shift();
        if (cells.length && cells[cells.length - 1] === "") cells.pop();
        return cells;
      };
      const header = parseRow(tblLines[0]);
      const rows = tblLines.slice(2).map(parseRow);
      return (
        <div key={blockIdx} tabIndex={0} role="region" aria-label="Tabelle" className="my-6 overflow-x-auto rounded-2xl border border-slate-200/80 shadow-sm">
          <table className="w-full text-xs sm:text-sm border-collapse">
            <thead>
              <tr>
                {header.map((h, i) => (
                  <th key={i} className="bg-slate-900 text-white px-3 py-2.5 text-left font-bold whitespace-nowrap">
                    {parseInlineFormatting(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri} className={ri % 2 ? "bg-slate-50" : "bg-white"}>
                  {r.map((c, ci) => (
                    <td key={ci} className="border-t border-slate-100 px-3 py-2 text-slate-700 align-top">
                      {parseInlineFormatting(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // 5. Lists (- item or * item)
    const lines = trimmed.split("\n");
    if (lines.length > 1 && lines.every(line => line.trim().startsWith("- ") || line.trim().startsWith("* ") || line.trim().length === 0)) {
      const items = lines.filter(l => l.trim().length > 0);
      return (
        <ul key={blockIdx} className="list-disc list-inside space-y-1.5 text-slate-700 my-3 pl-2">
          {items.map((it, i) => (
            <li key={i} className="leading-relaxed">
              {parseInlineFormatting(it.replace(/^[-*]\s+/, ""))}
            </li>
          ))}
        </ul>
      );
    }

    // 6. Block containing mixed text and Markdown images (e.g. ![alt](url) inside block)
    if (trimmed.includes("![") && trimmed.includes("](")) {
      const parts = trimmed.split(/(!\[.*?\]\(https?:\/\/[^\s\)]+\))/g);
      return (
        <div key={blockIdx} className="space-y-4">
          {parts.map((part, pIdx) => {
            const subImgMatch = part.match(/^!\[(.*?)\]\((https?:\/\/[^\s\)]+)\)$/);
            if (subImgMatch) {
              const altText = subImgMatch[1];
              const imgUrl = subImgMatch[2];
              return (
                <figure key={pIdx} className="my-6 space-y-2">
                  <div className="rounded-2xl overflow-hidden border border-slate-200/80 shadow-md bg-slate-950">
                    <img 
                      src={imgUrl} 
                      alt={altText || "Artikel Bild"} 
                      className="w-full max-h-[550px] object-cover"
                      loading="lazy" decoding="async" referrerPolicy="no-referrer"
                    />
                  </div>
                  {altText && altText !== "Cover" && (
                    <figcaption className="text-center text-xs text-slate-500 font-medium italic">
                      {altText}
                    </figcaption>
                  )}
                </figure>
              );
            }
            if (!part.trim()) return null;
            return (
              <p key={pIdx} className="whitespace-pre-line leading-relaxed text-slate-700">
                {parseInlineFormatting(part)}
              </p>
            );
          })}
        </div>
      );
    }

    // 7. Regular paragraph
    return (
      <p key={blockIdx} className="whitespace-pre-line leading-relaxed text-slate-700">
        {parseInlineFormatting(trimmed)}
      </p>
    );
  });
};

export default function BlogSection({ blogPosts, activeSlug, onOpenArticle, onCloseArticle, onOpenCallback, onBackToHome }: BlogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Alle");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeArticle, setActiveArticle] = useState<BlogPost | null>(
    activeSlug ? resolveBlogPost(blogPosts, activeSlug) || null : null
  );

  // URL -> Ansicht: geöffneten Artikel aus dem Slug ableiten (Deep-Link, Browser zurück/vor).
  useEffect(() => {
    setActiveArticle(activeSlug ? resolveBlogPost(blogPosts, activeSlug) || null : null);
  }, [activeSlug, blogPosts]);

  // Artikel öffnen: lokal setzen + URL im Eltern-Component aktualisieren.
  const openArticle = (post: BlogPost) => {
    setActiveArticle(post);
    if (onOpenArticle) onOpenArticle(post);
    else document.getElementById("ratgeber")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Zurück zur Übersicht: lokal leeren + URL aktualisieren.
  const closeArticle = () => {
    setActiveArticle(null);
    if (onCloseArticle) onCloseArticle();
  };

  // Beim Öffnen eines Artikels sanft an den Anfang des Blog-Bereichs scrollen
  useEffect(() => {
    if (activeArticle) {
      document.getElementById("ratgeber")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [activeArticle]);
  const [newsletterEmail, setNewsletterEmail] = useState<string>("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState<boolean>(false);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [selectedQuickStart, setSelectedQuickStart] = useState<QuickStartGuide | null>(null);

  const handleDownloadPdf = (guide: QuickStartGuide) => {
    setDownloadNotice(`PDF wird heruntergeladen: "${guide.title}" (${guide.fileSize})`);
    setTimeout(() => setDownloadNotice(null), 4500);
  };

  // Filter only publicly live articles (veröffentlicht + geplanter Zeitpunkt erreicht)
  const publishedPosts = blogPosts.filter(post => isBlogPostLive(post));

  // Dynamic Categories list based on published posts and standard categories
  const existingCategories = Array.from(new Set(publishedPosts.map(post => post.category).filter(Boolean)));
  const defaultCategories = ["Technik-Guides", "Sicherheitstipps", "Rechtliches", "Smart Home"];
  const allUniqueCategories = Array.from(new Set([...defaultCategories, ...existingCategories]));
  const categories = ["Alle", ...allUniqueCategories, "Quick-Start PDFs"];

  // Dynamic Tags list
  const allUniqueTags = Array.from(
    new Set(publishedPosts.flatMap(post => post.tags || []))
  ).filter(Boolean);

  // Filtered posts
  const filteredPosts = publishedPosts.filter(post => {
    const matchesCategory = selectedCategory === "Alle" || post.category === selectedCategory;
    const matchesSearch = searchQuery.trim() === "" || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (post.tags || []).some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesCategory && matchesSearch;
  });

  const featuredPost = publishedPosts.find(p => p.featured) || publishedPosts[0];

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim() && newsletterEmail.includes("@")) {
      try {
        await requestDoubleOptIn(newsletterEmail, "Blog Ratgeber Sidebar");
      } catch (err) {
        console.error("Double Opt-In submission error:", err);
      }
      setNewsletterSubscribed(true);
      setNewsletterEmail("");
      setTimeout(() => setNewsletterSubscribed(false), 8000);
    }
  };

  // Reusable WordPress Sidebar Component
  const renderSidebar = (inArticleView = false) => (
    <aside className="space-y-6 lg:sticky lg:top-6">
      {/* Widget 1: Suche (Search Widget) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-slate-900 font-bold text-xs uppercase tracking-wider">
          <Search className="w-4 h-4 text-blue-600" />
          <span>Blog durchsuchen</span>
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Suchbegriff eingeben..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && inArticleView) {
                closeArticle();
              }
            }}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-3.5 pr-9 py-2.5 text-xs font-medium text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-all"
          />
          {searchQuery ? (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          )}
        </div>
      </div>

      {/* Widget 2: Kategorien (Categories Widget) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-slate-900 font-bold text-xs uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <Folder className="w-4 h-4 text-blue-600" />
            <span>Kategorien</span>
          </div>
          <span className="text-xs text-slate-500 lowercase font-medium">({categories.length - 1} Themen)</span>
        </div>

        <div className="space-y-1 pt-1">
          {categories.map((cat) => {
            const count = cat === "Alle" 
              ? publishedPosts.length 
              : publishedPosts.filter(p => p.category === cat).length;
            const isActive = selectedCategory === cat;

            return (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  if (inArticleView) closeArticle();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20 font-bold"
                    : "bg-slate-50/70 text-slate-700 hover:bg-slate-100 hover:text-blue-600"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {isActive ? (
                    <FolderOpen className="w-4 h-4 text-white shrink-0" />
                  ) : (
                    <Folder className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <span className="truncate">{cat}</span>
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold shrink-0 ${
                  isActive ? "bg-white/20 text-white" : "bg-slate-200/70 text-slate-600"
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Widget: Quick-Start PDF Guides */}
      <div className="bg-gradient-to-br from-blue-900 to-slate-900 text-white rounded-2xl p-5 shadow-sm space-y-3 border border-blue-800">
        <div className="flex items-center gap-2 pb-2 border-b border-blue-800 text-blue-200 font-bold text-xs uppercase tracking-wider">
          <FileText className="w-4 h-4 text-blue-400" />
          <span>Quick-Start PDF Guides</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Kostenlose, bebilderte Schritt-für-Schritt Installations-PDFs für IP-Kameras & Netzwerke.
        </p>
        <button
          onClick={() => {
            setSelectedCategory("Quick-Start PDFs");
            if (inArticleView) closeArticle();
          }}
          className="w-full py-2.5 bg-[#ab0310] hover:bg-[#86020c] text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-blue-600/20"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Alle Guides anzeigen ({QUICK_START_GUIDES.length})</span>
        </button>
      </div>

      {/* Widget 3: Neueste Beiträge */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-slate-900 font-bold text-xs uppercase tracking-wider">
          <Newspaper className="w-4 h-4 text-blue-600" />
          <span>Neueste Beiträge</span>
        </div>

        <div className="space-y-3 pt-1">
          {publishedPosts.slice(0, 4).map((post) => {
            const isCurrent = activeArticle?.id === post.id;
            return (
              <div 
                key={post.id}
                onClick={() => openArticle(post)}
                className={`flex items-center gap-3 group cursor-pointer p-1.5 rounded-xl transition-colors ${
                  isCurrent ? "bg-blue-50/80 border border-blue-200" : "hover:bg-slate-50"
                }`}
              >
                <div className="w-16 h-12 rounded-lg bg-slate-900 overflow-hidden shrink-0 border border-slate-200/80">
                  <img 
                    src={post.image} 
                    alt={post.title} 
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform"
                    loading="lazy" decoding="async" referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs text-slate-600 block font-medium flex items-center gap-1 mb-0.5">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {post.date}
                  </span>
                  <p className={`text-xs font-bold transition-colors line-clamp-2 leading-snug ${
                    isCurrent ? "text-blue-600" : "text-slate-900 group-hover:text-blue-600"
                  }`}>
                    {post.title}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Widget 4: Schlagwörter / Tags */}
      {allUniqueTags.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-slate-900 font-bold text-xs uppercase tracking-wider">
            <Hash className="w-4 h-4 text-blue-600" />
            <span>Schlagwörter</span>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {allUniqueTags.map(tag => (
              <button
                key={tag}
                onClick={() => {
                  setSearchQuery(tag);
                  if (inArticleView) closeArticle();
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  searchQuery.toLowerCase() === tag.toLowerCase()
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Widget 5: Kundenberatung Service Box */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 rounded-2xl p-5 text-white border border-slate-800 shadow-lg relative overflow-hidden space-y-3">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#C8102E]/10 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="flex items-center gap-2 text-[#C8102E] font-extrabold text-xs uppercase tracking-wider">
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Experten-Service</span>
        </div>

        <p className="text-sm font-bold text-white leading-snug">
          Fragen zu Kameras, Netzwerken oder Datenschutz?
        </p>

        <p className="text-xs text-slate-300 leading-relaxed">
          Andreas Rettenegger & unser Technik-Team unterstützen Sie persönlich bei der Planung Ihrer Infrastruktur.
        </p>

        <button
          onClick={() => {
            if (inArticleView) closeArticle();
            if (onOpenCallback) onOpenCallback();
          }}
          className="w-full py-2.5 bg-[#C8102E] hover:bg-[#e04e22] text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-[#C8102E]/20 flex items-center justify-center gap-2 cursor-pointer mt-2"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Kostenlose Beratung anfordern</span>
        </button>
      </div>

      {/* Widget 6: Newsletter */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-xs uppercase tracking-wider pb-2 border-b border-slate-100">
          <Send className="w-4 h-4 text-blue-600" />
          <span>Ratgeber Newsletter</span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Neue Praxis-Guides, rechtliche Updates & Technik-Tipps direkt ins Postfach erhalten.
        </p>

        {newsletterSubscribed ? (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Bitte E-Mail-Postfach prüfen (Double-Opt-In-Bestätigungslink gesendet)!</span>
          </div>
        ) : (
          <form onSubmit={handleNewsletterSubmit} className="space-y-2">
            <input
              type="email"
              required
              placeholder="Ihre E-Mail-Adresse..."
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
            />
            <button
              type="submit"
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Kostenfrei Abonnieren
            </button>
          </form>
        )}
      </div>
    </aside>
  );

  const showPdfs = selectedCategory === "Quick-Start PDFs";
  const listPosts = featuredPost && selectedCategory === "Alle" && !searchQuery ? filteredPosts.filter((p) => p.id !== featuredPost.id) : filteredPosts;

  return (
    <section id="ratgeber" className={`relative ${activeArticle ? "py-16 bg-slate-50/80 border-t border-slate-100" : "bg-white"}`}>

      {!activeArticle && (
      <>
        {/* Kopf: Brotkrümel, Titel, Suche, Themen (Redesign-Prototyp) */}
        <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10">
          <nav aria-label="Brotkrümel" className="text-sm text-slate-500 mb-6">
            <a href="/" onClick={(e) => { e.preventDefault(); onBackToHome?.(); }} className="inline-block py-2 hover:text-[#ab0310]">Startseite</a>
            <span className="mx-2" aria-hidden="true">›</span>
            <span aria-current="page" className="text-[#111216]">Ratgeber</span>
          </nav>
          <h1 className="font-display font-semibold text-4xl sm:text-5xl text-[#111216] leading-tight">Ratgeber aus der Praxis</h1>
          <p className="text-lg text-slate-600 mt-3 max-w-[62ch]">Kameras, WLAN, NAS, Smart Home und PC – so erklärt, wie wir es auch beim Kunden vor Ort erklären.</p>
          <div className="mt-8 flex flex-col lg:flex-row lg:items-center gap-4">
            <label className="relative flex items-center w-full lg:w-[380px] h-12 rounded-full bg-black/[.06] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#ab0310]/25 transition-colors">
              <Search className="w-[18px] h-[18px] text-slate-500 absolute left-4 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ratgeber durchsuchen, z. B. WLAN Garten"
                aria-label="Ratgeber durchsuchen"
                className="w-full h-full bg-transparent pl-11 pr-10 rounded-full outline-none text-[15px] text-[#111216] placeholder:text-slate-500"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-3 p-1 text-slate-400 hover:text-[#111216] cursor-pointer" aria-label="Suche leeren"><X className="w-4 h-4" /></button>
              )}
            </label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Nach Thema filtern">
              {categories.map((cat) => {
                const n = cat === "Alle" ? publishedPosts.length : cat === "Quick-Start PDFs" ? QUICK_START_GUIDES.length : publishedPosts.filter((p) => p.category === cat).length;
                if (n === 0 && cat !== "Alle") return null;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    aria-pressed={selectedCategory === cat}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[15px] font-medium border transition-colors cursor-pointer ${
                      selectedCategory === cat ? "bg-[#111216] text-white border-[#111216]" : "bg-white text-slate-700 border-black/10 hover:border-black/25"
                    }`}
                  >
                    {cat === "Quick-Start PDFs" ? "Anleitungen (PDF)" : cat}
                    <b className={`text-xs font-semibold ${selectedCategory === cat ? "text-white/70" : "text-slate-400"}`}>{n}</b>
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        <div id="artikel" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
          {downloadNotice && (
            <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-2xl flex items-center gap-2.5 text-sm" role="status">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" /> {downloadNotice}
            </div>
          )}

          {showPdfs ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {QUICK_START_GUIDES.map((guide) => (
                <div key={guide.id} className="bg-white rounded-[20px] border border-black/[.08] p-6 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3 text-sm text-slate-500">
                    <span className="font-medium text-[#ab0310]">{guide.category}</span>
                    <span>{guide.pages} · {guide.fileSize}</span>
                  </div>
                  <h3 className="font-display font-semibold text-xl text-[#111216] leading-snug">{guide.title}</h3>
                  <p className="text-slate-600">{guide.description}</p>
                  <div className="mt-auto pt-4 flex flex-wrap gap-2.5">
                    <button onClick={() => setSelectedQuickStart(guide)} className="px-5 py-2.5 rounded-full border border-black/15 hover:border-[#ab0310]/40 font-semibold text-[#111216] inline-flex items-center gap-2 cursor-pointer"><FileText className="w-4 h-4" /> Online lesen</button>
                    <button onClick={() => handleDownloadPdf(guide)} className="px-5 py-2.5 rounded-full bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold inline-flex items-center gap-2 cursor-pointer"><Download className="w-4 h-4" /> PDF herunterladen</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Hervorgehobener Artikel */}
              {featuredPost && selectedCategory === "Alle" && !searchQuery && (
                <a
                  href={`/blog/${blogSlug(featuredPost)}`}
                  onClick={(e) => { e.preventDefault(); openArticle(featuredPost); }}
                  className="glow-dark group grid grid-cols-1 md:grid-cols-2 rounded-[28px] overflow-hidden text-white no-underline mb-10"
                >
                  {featuredPost.image && (
                    <div className="aspect-[16/10] md:aspect-auto overflow-hidden">
                      <img src={featuredPost.image} alt="" className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                    </div>
                  )}
                  <div className="p-7 sm:p-10 flex flex-col justify-center gap-3">
                    <span className="text-sm text-white/70">{[featuredPost.category, featuredPost.date, featuredPost.readTime].filter(Boolean).join(" · ")}</span>
                    <h2 className="font-display font-semibold text-2xl sm:text-3xl leading-tight">{featuredPost.title}</h2>
                    <p className="text-[#d4d5dc] text-[17px] line-clamp-3">{featuredPost.excerpt}</p>
                    <span className="mt-2 inline-flex items-center gap-1.5 font-display font-medium text-[#ff8a95]">Weiterlesen <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span>
                  </div>
                </a>
              )}

              <p className="text-sm text-slate-500 mb-5" aria-live="polite">
                {listPosts.length} {listPosts.length === 1 ? "Artikel" : "Artikel"}
                {selectedCategory !== "Alle" && <> in „{selectedCategory}“</>}
                {searchQuery && <> zu „{searchQuery}“</>}
                {(selectedCategory !== "Alle" || searchQuery) && (
                  <button onClick={() => { setSelectedCategory("Alle"); setSearchQuery(""); }} className="ml-3 font-medium text-[#ab0310] hover:underline cursor-pointer">Alle anzeigen</button>
                )}
              </p>

              {listPosts.length === 0 ? (
                <div className="rounded-[20px] border border-black/[.08] p-10 text-center">
                  <h3 className="font-display font-semibold text-xl text-[#111216]">Keine Artikel gefunden</h3>
                  <p className="text-slate-600 mt-2">Versuchen Sie einen anderen Suchbegriff oder ein anderes Thema.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {listPosts.map((post) => (
                    <a
                      key={post.id}
                      href={`/blog/${blogSlug(post)}`}
                      onClick={(e) => { e.preventDefault(); openArticle(post); }}
                      className="group bg-white border border-black/[.08] rounded-[20px] overflow-hidden flex flex-col no-underline hover:border-[#ab0310]/40 hover:-translate-y-0.5 transition-all"
                    >
                      {post.image && (
                        <div className="aspect-[16/9] overflow-hidden">
                          <img src={post.image} alt="" className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                        </div>
                      )}
                      <div className="p-6 flex flex-col gap-2.5 flex-1">
                        <span className="text-sm text-slate-500">{[post.category, post.date, post.readTime].filter(Boolean).join(" · ")}</span>
                        <h3 className="font-display font-semibold text-lg text-[#111216] leading-snug group-hover:text-[#ab0310] transition-colors">{post.title}</h3>
                        <p className="text-slate-600 line-clamp-3">{post.excerpt}</p>
                        <span className="mt-auto pt-1 font-display font-medium text-[15px] text-[#ab0310]">Weiterlesen →</span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Anleitungen als PDF */}
        {!showPdfs && (
          <div id="anleitungen" className="bg-slate-50 py-14 sm:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex gap-4 items-start">
                <span className="grid place-items-center w-12 h-12 rounded-[14px] bg-[#fdf0f1] text-[#ab0310] shrink-0"><FileText className="w-6 h-6" /></span>
                <div>
                  <h2 className="font-display font-semibold text-2xl sm:text-3xl text-[#111216]">Schritt-für-Schritt-Anleitungen als PDF</h2>
                  <p className="text-slate-600 text-lg mt-2 max-w-[60ch]">Kostenlose, bebilderte Installationsanleitungen für IP-Kameras und Netzwerke – zum Ausdrucken oder fürs Handy.</p>
                </div>
              </div>
              <button onClick={() => { setSelectedCategory("Quick-Start PDFs"); document.getElementById("ratgeber")?.scrollIntoView({ behavior: "smooth" }); }}
                className="shrink-0 bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold px-7 py-3.5 rounded-full cursor-pointer">
                Alle {QUICK_START_GUIDES.length} Anleitungen ansehen
              </button>
            </div>
          </div>
        )}

        {/* Beratung */}
        <div id="beratung" className="glow-dark text-white py-16 sm:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,.7fr)] gap-10 items-center">
            <div>
              <h2 className="font-display font-semibold text-3xl sm:text-4xl leading-tight">Ihre Frage ist nicht dabei?</h2>
              <p className="text-lg text-[#d4d5dc] mt-4 max-w-[62ch]">Rufen Sie an oder schreiben Sie uns. Wir beraten unverbindlich – und wenn es gewünscht ist, kommen wir vorbei und lösen das Problem direkt bei Ihnen.</p>
            </div>
            <div className="rounded-[22px] p-6 bg-white/[.07] border border-white/15 backdrop-blur-xl">
              <ul className="grid gap-3 mb-5">
                <li><a href="tel:+43725521100" className="inline-block py-2 hover:underline">+43 7255 211 00</a></li>
                <li><a href="mailto:support@it-market.at" className="inline-block py-2 hover:underline">support@it-market.at</a></li>
              </ul>
              <button onClick={() => onOpenCallback?.()} className="w-full bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold px-6 py-3.5 rounded-full cursor-pointer">Kostenlose Erstberatung anfragen</button>
            </div>
          </div>
        </div>
      </>
      )}

      {/* Article Detail Reader – Vollseiten-Ansicht (kein Modal) */}
      {activeArticle && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fadeIn">
          <div className="w-full">

            {/* Top Bar */}
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
              <button
                onClick={() => closeArticle()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Zurück zur Übersicht</span>
              </button>
            </div>

            {/* Modal Grid: Main Article Content (Col 8/12) + Sidebar (Col 4/12) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Main Article Content */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Header Image */}
                <div className="relative min-h-[280px] sm:min-h-[340px] w-full bg-slate-950 flex flex-col justify-end p-6 sm:p-8 overflow-hidden rounded-2xl">
                  <img 
                    src={activeArticle.image} 
                    alt={activeArticle.title} 
                    className="absolute inset-0 w-full h-full object-cover object-top opacity-75"
                    loading="lazy" decoding="async" referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/20"></div>
                  
                  <div className="relative z-10 text-white pt-10">
                    <div className="flex items-center gap-3 text-xs mb-3 flex-wrap">
                      <span className="bg-blue-600 text-white font-bold px-3 py-1 rounded-full uppercase tracking-wider text-xs">
                        {activeArticle.category}
                      </span>
                      <span className="flex items-center gap-1 text-slate-300">
                        <Clock className="w-3.5 h-3.5 text-blue-400" />
                        {activeArticle.readTime}
                      </span>
                      <span className="text-slate-400">• {activeArticle.date}</span>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-extrabold font-display leading-snug pt-1 text-white">
                      {activeArticle.title}
                    </h1>
                  </div>
                </div>

                {/* Author Info */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-sm font-bold text-slate-900 block">{activeArticle.author}</span>
                      <span className="text-xs text-slate-500 block">Autor & Redaktion</span>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({ title: activeArticle.title, url: window.location.href }).catch(() => {});
                      } else {
                        navigator.clipboard.writeText(window.location.href);
                        alert("Link in Zwischenablage kopiert!");
                      }
                    }}
                    className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                    title="Artikel teilen"
                  >
                    <Share2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Teilen</span>
                  </button>
                </div>

                {/* Excerpt Lead */}
                <div className="p-4 rounded-2xl bg-blue-50/70 border-l-4 border-blue-600 text-slate-800 font-medium text-sm sm:text-base leading-relaxed">
                  {activeArticle.excerpt}
                </div>

                {/* Article Content Render */}
                <div className="prose prose-slate max-w-none text-slate-700 text-sm sm:text-base leading-relaxed space-y-4">
                  {renderFormattedContent(activeArticle.content)}
                </div>

                {/* Tags list */}
                <div className="pt-6 border-t border-slate-100 flex items-center gap-2 flex-wrap">
                  <Tag className="w-4 h-4 text-slate-400" />
                  {(activeArticle.tags || []).map(tag => (
                    <button
                      key={tag}
                      onClick={() => {
                        setSearchQuery(tag);
                        closeArticle();
                      }}
                      className="text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-600 px-3 py-1 rounded-lg cursor-pointer transition-colors"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>

                {/* Related Articles Section inside Reader Mode */}
                {publishedPosts.filter(p => p.id !== activeArticle.id).length > 0 && (
                  <div className="pt-6 border-t border-slate-200/80 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 uppercase tracking-wider text-xs">
                      <Newspaper className="w-4 h-4 text-blue-600" />
                      <span>Weitere passende Beiträge</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {publishedPosts
                        .filter(p => p.id !== activeArticle.id)
                        .slice(0, 2)
                        .map(relPost => (
                          <div 
                            key={relPost.id}
                            onClick={() => openArticle(relPost)}
                            className="p-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 hover:bg-white hover:border-blue-300 hover:shadow-md transition-all cursor-pointer flex gap-3 items-center group"
                          >
                            <img 
                              src={relPost.image} 
                              alt={relPost.title} 
                              className="w-16 h-14 rounded-xl object-cover shrink-0 border border-slate-200"
                              loading="lazy" decoding="async" referrerPolicy="no-referrer"
                            />
                            <div className="min-w-0 flex-1">
                              <span className="text-xs text-blue-600 font-bold block mb-0.5">{relPost.category}</span>
                              <h3 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                                {relPost.title}
                              </h3>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* CTA Banner */}
                <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold text-rose-400 uppercase tracking-wider block mb-1">
                      Individuelle Fachberatung
                    </span>
                    <h2 className="text-base font-bold text-white">Fragen zu diesem Thema oder Komponenten?</h2>
                    <p className="text-xs text-slate-400 mt-1">Sprechen Sie direkt mit unseren Sicherheitsexperten.</p>
                  </div>
                  <button
                    onClick={() => {
                      closeArticle();
                      if (onOpenCallback) onOpenCallback();
                    }}
                    className="px-5 py-2.5 bg-[#C8102E] hover:bg-[#e04e22] text-white rounded-xl text-xs font-extrabold transition-all shadow-lg shadow-[#C8102E]/20 whitespace-nowrap cursor-pointer"
                  >
                    Rückruf anfordern
                  </button>
                </div>

              </div>

              {/* Sidebar Column inside Article View */}
              <div className="lg:col-span-4">
                {renderSidebar(true)}
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Quick-Start Guide Reader Modal */}
      {selectedQuickStart && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 relative my-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block">
                    {selectedQuickStart.category} • {selectedQuickStart.version}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {selectedQuickStart.title}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedQuickStart(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {selectedQuickStart.description}
            </p>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Vollständige Schritt-für-Schritt Installationsanleitung:
              </h4>
              <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                {selectedQuickStart.steps.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500">
                Format: PDF • {selectedQuickStart.pages} • {selectedQuickStart.fileSize}
              </span>
              <button
                onClick={() => {
                  handleDownloadPdf(selectedQuickStart);
                  setSelectedQuickStart(null);
                }}
                className="px-5 py-2.5 bg-[#ab0310] hover:bg-[#86020c] text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-600/20 flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>PDF Jetzt Herunterladen</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
