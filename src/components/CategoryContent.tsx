import React from "react";
import { Check, Phone, Mail, Plus, ArrowRight, MapPin, Layers, ShieldCheck, Ban, Wrench, BellOff, Download, Lock, Cpu, Gauge, HardDrive, Image as ImageIcon, Camera, Users, Plug, Lightbulb, BellRing, CloudSun } from "lucide-react";
import { ConfiguratorOption, formatPrice } from "../types";

// Inhalte der Kategorieseiten nach dem Redesign-Prototyp.
// Bewusst ohne Preise: Preise kommen nur aus den Produktdaten, damit nichts veraltet.

type Table = { cols: string[]; rows: [string, ...string[]][] };
type Block =
  | { kind: "steps"; id: string; soft?: boolean; title: string; lead?: string; items: { tag: string; title: string; text: string; ex?: string }[] }
  | { kind: "table"; id: string; soft?: boolean; title: string; lead?: string; table: Table }
  | { kind: "cards"; id: string; soft?: boolean; title: string; lead?: string; items: { icon?: React.ElementType; title: string; text: string; bullets?: string[] }[] }
  | { kind: "local"; id: string; soft?: boolean; title: string; lead: string; bullets: string[]; pairs: [string, string][] }
  | { kind: "services"; id: string; soft?: boolean; title: string; lead: string };

export interface HeroDef {
  h1: string;
  text: string;
  cta: string;
  ctaTarget?: string; // Abschnitts-ID, Standard: Produkte
  ghost: string;
  dark?: boolean;
  art?: { img: string; pos: string }[]; // freigestellte Bilder für den dunklen Kopfbereich
  tags: { label: string; group?: string; href?: string; pos: string }[];
}
export interface GroupDef { key: string; label: string; re: RegExp }

export interface CategoryContentDef {
  noBrand?: boolean; // Produktnamen beginnen nicht mit der Marke (z. B. PCs)
  hero?: HeroDef;
  groups?: GroupDef[];
  trust?: [React.ElementType, string, string][]; // Vorteile-Streifen unter dem Kopfbereich
  prodTitle?: string;
  prodLead?: string;
  before?: Block[]; // vor der Produktliste
  after: Block[]; // nach der Produktliste
  faqTitle: string;
  faq: [string, string][];
  advice: { title: string; text: string; button?: string };
}

export const CATEGORY_CONTENT: Record<string, CategoryContentDef> = {
  netzwerke: {
    hero: { h1: "WLAN, das bis in den letzten Winkel reicht.", text: "UniFi von Ubiquiti: WiFi-7-Access-Points, PoE-Switches und Gateways, die zusammen ein Netzwerk bilden – für Haus, Büro und Betrieb. Wir planen, verkabeln und richten es ein.", cta: "Produkte ansehen", ghost: "WLAN-Planung anfragen",
      tags: [{ label: "WLAN", group: "ap", pos: "left-[18%]" }, { label: "Gateways", group: "gw", pos: "left-1/2" }, { label: "Switches", group: "sw", pos: "left-[82%]" }] },
    groups: [
      { key: "ap", label: "WLAN Access Points", re: /\bU[67]\b|U[67] |access ?point|\bAP\b|mesh|outdoor/i },
      { key: "sw", label: "Switches", re: /switch|USW/i },
      { key: "gw", label: "Gateways & Router", re: /gateway|router|UDR|UCG|dream/i },
    ],
    trust: [[MapPin, "WLAN-Planung vor Ort", "Wir messen nach und setzen Access Points dorthin, wo sie gebraucht werden."], [Layers, "Ein System statt Bastelei", "Gateway, Switches und WLAN in einer App – mit Gäste-WLAN und Kinderschutz."], [ShieldCheck, "Sicher getrennt", "Kameras, Smart Home und Gäste in eigenen Netzen (VLANs), mit Bedrohungserkennung."]],
    prodTitle: "UniFi Access Points, Switches und Gateways",
    prodLead: "Alle Geräte arbeiten in der UniFi-Network-App zusammen. Nicht sicher, was Sie brauchen? Der Aufbau unten erklärt es in drei Schritten.",
    after: [
      {
        kind: "steps", id: "aufbau", soft: true, title: "So baut sich ein UniFi-Netzwerk auf",
        lead: "Drei Bausteine – jeder hat eine Aufgabe. Im Einfamilienhaus reichen oft ein Gateway, ein kleiner PoE-Switch und zwei Access Points.",
        items: [
          { tag: "1 · Gateway", title: "Router und Firewall", text: "Verbindet Ihr Netzwerk mit dem Internet, schützt es und verwaltet alle UniFi-Geräte.", ex: "z. B. Cloud Gateway Max, Cloud Gateway Fiber, Dream Router 7" },
          { tag: "2 · Switch", title: "Verteilt die Kabel", text: "Versorgt Access Points und Kameras über PoE gleich mit Strom – eine Steckdose weniger pro Gerät.", ex: "z. B. Switch Lite 8 PoE, Switch Lite 16 PoE, Switch 24" },
          { tag: "3 · Access Point", title: "Bringt das WLAN", text: "Pro Stockwerk oder Gartenbereich einer – so gibt es keine Funklöcher mehr.", ex: "z. B. U7 Mesh, U7 Outdoor" },
        ],
      },
      {
        kind: "table", id: "vergleich", title: "Welches Gateway passt?", lead: "Das Gateway ist das Herz des Netzwerks. Die drei im Vergleich:",
        table: {
          cols: ["Cloud Gateway Max", "Cloud Gateway Fiber", "Dream Router 7"],
          rows: [
            ["Anschlüsse", "5× 2,5 Gigabit", "2× SFP+, 1× 10 GbE, 4× 2,5 GbE", "10G-SFP+, PoE-Port"],
            ["WLAN eingebaut", "–", "–", "WiFi 7, rund 160 m²"],
            ["Firewall (IDS/IPS)", "bis 2,3 Gbit/s", "bis 5 Gbit/s", "bis 2,3 Gbit/s"],
            ["Besonders", "Videorekorder, bis 4 Internet-Anschlüsse", "Videorekorder (NVMe-SSD separat), PoE+-Port", "Switch und Controller eingebaut"],
            ["Am besten für", "Haus und kleines Büro", "Glasfaser-Anschluss, Betriebe", "Wohnung oder Haus ohne Extra-Access-Point"],
          ],
        },
      },
    ],
    faqTitle: "Häufige Fragen zu Netzwerk und WLAN",
    faq: [
      ["Reicht nicht ein WLAN-Verstärker?", "Für eine Wohnung oft ja. In Häusern mit mehreren Stockwerken, dicken Wänden oder Garten bringen Access Points am Netzwerkkabel deutlich stabileres WLAN – ohne halbierte Geschwindigkeit wie bei vielen Verstärkern."],
      ["Brauche ich WiFi 7?", "Nicht zwingend. WiFi-7-Access-Points funktionieren mit allen älteren Geräten und sind für die nächsten Jahre gerüstet. Den vollen Vorteil spüren neue Handys und Laptops."],
      ["Was bedeutet PoE?", "Power over Ethernet: Strom und Daten kommen über dasselbe Netzwerkkabel. Access Points und Kameras brauchen dann keine eigene Steckdose."],
      ["Kann ich mein bestehendes Modem behalten?", "In den meisten Fällen ja. Das UniFi-Gateway kommt hinter das Modem Ihres Anbieters. Bei Glasfaser mit SFP-Modul kann das Cloud Gateway Fiber den Anschluss direkt übernehmen – das klären wir vorab."],
    ],
    advice: { title: "WLAN planen und einrichten lassen", text: "Wir sehen uns Haus oder Betrieb an, planen die Standorte der Access Points, verlegen Netzwerkkabel und richten alles in der UniFi-App ein – inklusive Gäste-WLAN und getrennter Netze für Kameras und Smart Home. Den Preis nennen wir Ihnen nach dem kostenlosen Erstgespräch." },
  },

  kameras: {
    hero: { h1: "Überwachungs\u00adkameras für außen und innen – ohne Abo.", text: "Reolink-Kameras mit 4K und KI-Erkennung. Die Aufnahmen bleiben bei Ihnen – auf microSD, Rekorder oder NAS. Auf Wunsch planen, montieren und richten wir alles in Oberösterreich ein.", cta: "Kameras ansehen", ghost: "Planung anfragen",
      tags: [{ label: "Ohne Kabel", group: "kabellos", pos: "left-[18%]" }, { label: "Außen", group: "aus", pos: "left-1/2" }, { label: "Innen", group: "innen", pos: "left-[82%]" }] },
    groups: [
      { key: "kabellos", label: "Akku, Solar & 4G", re: /argus|\bgo\b|solar floodlight|akku|\b4g\b|lte|kabellos/i },
      { key: "aus", label: "Außenkameras", re: /RLC-|elite|E1 Outdoor|trackmix|duo|RP-|omvi|bullet|dome|außen/i },
      { key: "innen", label: "Innenkameras", re: /lumus|E1 Zoom|innen|indoor/i },
      { key: "zub", label: "Rekorder & Zubehör", re: /rekorder|RLN|NVR|solarpanel|panel|halterung|zubehör/i },
    ],
    trust: [[Ban, "Keine Abo-Kosten", "Aufnahme lokal auf microSD, Rekorder oder NAS – ohne Cloud-Gebühren."], [Wrench, "Planung und Montage", "Wir legen Kamerapositionen fest, verlegen Kabel und richten die App ein."], [BellOff, "Weniger Fehlalarme", "KI unterscheidet Personen, Fahrzeuge und Tiere von Ästen und Regen."]],
    prodTitle: "Reolink-Kameras, Rekorder und Zubehör",
    prodLead: "Für Haus, Hof, Hütte und Betrieb. Sie sind unsicher, welche passt? Der Vergleich weiter unten hilft – oder Sie fragen uns direkt.",
    after: [
      {
        kind: "table", id: "strom", soft: true, title: "Welche Stromversorgung passt zu Ihrem Montageort?", lead: "Die wichtigste Frage vor dem Kauf. Wir sehen uns den Ort gerne vorher an.",
        table: {
          cols: ["PoE-Kabel", "WLAN + Steckdose", "Akku + Solar", "4G-Mobilfunk"],
          rows: [
            ["So funktioniert's", "Strom und Bild über ein Netzwerkkabel", "Bild per WLAN, Strom aus der Steckdose", "Akku, den ein Solarpanel nachlädt", "Bild über eine SIM-Wertkarte, Akku mit Solar"],
            ["Gut für", "Dauerbetrieb, Einfahrten, Betriebe", "Häuser mit gutem WLAN am Montageort", "Garten, Schuppen, Orte ohne Kabel", "Hütte, Stall, Baustelle ohne WLAN"],
            ["Zu beachten", "Kabel muss verlegt werden – das übernehmen wir", "WLAN-Empfang am Montageort prüfen", "Braucht etwas Sonne, im Winter Panel schneefrei halten", "Mobilfunkempfang vor Ort prüfen"],
          ],
        },
      },
    ],
    faqTitle: "Häufige Fragen zu Überwachungskameras",
    faq: [
      ["Fallen monatliche Kosten an?", "Nein, für die Aufzeichnung nicht. Die Kameras speichern auf microSD-Karte, auf einem Reolink-Rekorder oder auf einem NAS bei Ihnen. Cloud-Dienste des Herstellers sind optional. Bei der 4G-Kamera brauchen Sie nur eine SIM-Wertkarte."],
      ["Was darf ich filmen?", "Ihr eigenes Grundstück. Öffentliche Gehwege, Straßen und Nachbargrundstücke sollten nicht im Bild sein. Viele Kameras erlauben Privatzonen, mit denen sich solche Bereiche schwärzen lassen. Bei der Planung richten wir die Kameras entsprechend aus."],
      ["PoE oder WLAN – was ist besser?", "PoE ist am zuverlässigsten: Ein Kabel liefert Strom und Bild, ohne Funkstörungen. WLAN-Kameras sind schneller montiert, brauchen aber guten Empfang und eine Steckdose am Montageort."],
      ["Funktionieren die Kameras im Winter?", "Die Außenkameras sind wetterfest (IP66 oder IP67). Bei Solarbetrieb das Panel möglichst nach Süden ausrichten und schneefrei halten. Für schattige Lagen gibt es das Solarpanel 2S mit Pufferakku."],
    ],
    advice: { title: "Kameras planen und montieren lassen", text: "Wir kommen vorbei, legen Kamerapositionen und Blickwinkel fest, prüfen WLAN- oder Mobilfunkempfang und montieren alles sauber. Danach richten wir die App auf Ihrem Handy ein. Den Preis für die Montage nennen wir Ihnen nach dem kostenlosen Erstgespräch." },
  },

  nas: {
    hero: { h1: "Ihre eigene Cloud – zuhause oder im Büro.", text: "Ein NAS sichert PCs und Handys automatisch, hält Fotos und Dateien fürs ganze Team bereit und speichert Kamera-Aufnahmen. Ohne monatliche Abo-Kosten, und die Daten bleiben bei Ihnen.", cta: "NAS-Systeme ansehen", ghost: "Einrichtung anfragen", dark: true,
      art: [{ img: "/hero/cut-dxp2800.webp", pos: "left-0 h-[46%] z-[1]" }, { img: "/hero/cut-dxp4800-plus.webp", pos: "right-0 h-[44%] z-[1]" }, { img: "/hero/cut-f4-425.webp", pos: "left-1/2 -translate-x-1/2 h-[52%] z-[2]" }],
      tags: [{ label: "2 Schächte", group: "b2", pos: "left-[15%]" }, { label: "4 Schächte", group: "b4", pos: "left-1/2" }, { label: "Vergleich", href: "vergleich", pos: "left-[85%]" }] },
    groups: [
      { key: "b2", label: "2 Schächte", re: /DXP2800|DS2\d\d|2-?Bay|2 Schächte|F2-/i },
      { key: "b4", label: "4 Schächte", re: /DXP4800|DS4\d\d|DS9\d\d|4-?Bay|4 Schächte|F4-/i },
      // Festplatten: Laufwerks-Begriff im Namen, aber kein NAS-Gerät („DXP2800 ohne Festplatten“ zählt nicht)
      { key: "hdd", label: "Festplatten", re: /^(?!.*(?:\bDXP\d|\bDS\d{3}|\bF\d-\d|\b\d-?Bay\b|Schächte|NAS-System)).*(?:festplatte|\bhdd\b|\bssd\b|ironwolf|\bwd red\b|red plus|red pro|\bn300\b|\bexos\b)/i },
    ],
    trust: [[Download, "Automatische Backups", "PCs, Mac und Handys sichern sich selbst – ohne dass jemand daran denken muss."], [Lock, "Daten bleiben im Haus", "Keine fremden Server, keine monatlichen Cloud-Gebühren."], [Wrench, "Fertig eingerichtet", "Wir bauen Festplatten ein, richten Backups und Zugriff vom Handy ein."]],
    prodTitle: "NAS von UGREEN, Synology und TerraMaster",
    prodLead: "Preise für das Gerät. Festplatten stellen wir passend zu Ihrer Datenmenge zusammen – fragen Sie uns nach der richtigen Größe.",
    after: [
      {
        kind: "cards", id: "einsatz", soft: true, title: "Was ein NAS für Sie erledigt",
        items: [
          { icon: HardDrive, title: "Backups", text: "Sichert PCs, Mac und Handys automatisch – auch ältere Versionen von Dateien." },
          { icon: ImageIcon, title: "Fotos und Videos", text: "Die Familienfotos an einem Ort, mit eigener Foto-App aufs Handy." },
          { icon: Camera, title: "Kamera-Aufzeichnung", text: "Speichert die Aufnahmen Ihrer IP-Kameras dauerhaft im Haus." },
          { icon: Users, title: "Dateien fürs Team", text: "Gemeinsame Ordner fürs Büro, mit Rechten pro Person." },
        ],
      },
      {
        kind: "table", id: "vergleich", title: "Die vier NAS im Vergleich", lead: "2 Schächte reichen für die meisten Haushalte. 4 Schächte lohnen sich bei vielen Daten, Kamera-Aufzeichnung oder im Büro.",
        table: {
          cols: ["UGREEN DXP2800", "Synology DS224+", "TerraMaster F4-425", "UGREEN DXP4800 Plus"],
          rows: [
            ["Schächte", "2 + 2× M.2", "2", "4", "4 + 2× M.2"],
            ["Prozessor", "Intel N100, 4 Kerne", "Celeron J4125, 4 Kerne", "Celeron N5095, 4 Kerne", "Pentium Gold 8505, 5 Kerne"],
            ["Arbeitsspeicher", "8 GB DDR5 (bis 16 GB)", "2 GB DDR4 (bis 6 GB)", "4 GB DDR4 (bis 16 GB)", "8 GB DDR5 (bis 64 GB)"],
            ["Netzwerk", "2,5 GbE", "2× 1 GbE", "2,5 GbE", "10 GbE + 2,5 GbE"],
            ["Besonders", "Docker und virtuelle Maschinen", "Synology Photos und Drive, SHR", "Leise, für Wohnzimmer und Büro", "KI-Fotoalben, virtuelle Maschinen"],
          ],
        },
      },
    ],
    faqTitle: "Häufige Fragen zum NAS",
    faq: [
      ["Welche Festplatten brauche ich?", "Für ein NAS im Dauerbetrieb empfehlen wir NAS-Festplatten wie Seagate IronWolf oder WD Red. Die Größe richtet sich nach Ihrer Datenmenge – wir rechnen das gemeinsam mit Ihnen aus und planen Reserve ein."],
      ["Ist RAID schon ein Backup?", "Nein. RAID spiegelt die Daten auf zwei oder mehr Festplatten – fällt eine aus, läuft das NAS weiter. Gegen versehentliches Löschen, Verschlüsselungs-Trojaner, Brand oder Diebstahl hilft nur eine zusätzliche Sicherung, etwa auf eine externe Festplatte oder ein zweites NAS."],
      ["Kann ich von unterwegs auf meine Daten zugreifen?", "Ja, über die App des Herstellers am Handy oder im Browser. Wir richten den Zugriff so ein, dass er sicher verschlüsselt ist."],
      ["Fallen laufende Kosten an?", "Kein Abo – nur der Strom. Geräte wie die UGREEN DXP2800 mit Intel N100 sind auf sparsamen Dauerbetrieb ausgelegt."],
    ],
    advice: { title: "NAS fertig eingerichtet bekommen", text: "Wir wählen das passende Gerät und die Festplatten, bauen alles ein, richten RAID, Backups für Ihre Geräte und den Zugriff vom Handy ein – und zeigen Ihnen, wie Sie Dateien wiederherstellen. Den Preis nennen wir Ihnen nach dem kostenlosen Erstgespräch." },
  },

  hotspot: {
    hero: { h1: "Gäste-WLAN und Richtfunk – ohne Kabel zu graben.", text: "WLAN für Gäste mit Zugangscodes, Outdoor-WLAN für Gastgarten und Hof, und Funkstrecken, die das Netzwerk ins Nebengebäude bringen. Mit UniFi und MikroTik – von uns geplant und ausgerichtet.", cta: "Lösungen ansehen", ctaTarget: "loesungen", ghost: "Beratung anfragen",
      tags: [{ label: "Access Points", group: "ap", pos: "left-[18%]" }, { label: "Richtfunk", group: "rf", pos: "left-1/2" }, { label: "Gäste-WLAN", href: "loesungen", pos: "left-[82%]" }] },
    groups: [
      { key: "ap", label: "Access Points", re: /\bU[67]|access ?point|wifi|wi-fi 7|wand-ap/i },
      { key: "rf", label: "Richtfunk", re: /wire ?cube|sxt|bridge|richtfunk|60 ?ghz|antenne/i },
    ],
    prodTitle: "Access Points und Richtfunk",
    prodLead: "Von UniFi und MikroTik. Beim Richtfunk sagen wir Ihnen gerne vorab, welches Gerät für Ihre Strecke passt.",
    before: [
      {
        kind: "cards", id: "loesungen", title: "Vier Lösungen, ein Ansprechpartner", lead: "Wir stimmen die Hardware auf Ihren Ort ab, montieren und richten alles ein.",
        items: [
          { title: "Gäste-WLAN mit Anmeldeseite", text: "Für Hotels, Gastronomie, Praxen und Vereine.", bullets: ["Anmeldeseite mit Zugangscodes (Voucher) zum Ausdrucken", "Gäste- und Firmennetz strikt getrennt", "Bandbreite pro Gast begrenzt – das Netz bleibt schnell"] },
          { title: "Outdoor-WLAN", text: "Für Gastgärten, Campingplätze, Höfe und Veranstaltungsflächen.", bullets: ["Wetterfeste Access Points mit großer Reichweite", "Nahtloser Übergang zwischen innen und außen", "Montage an Wand oder Mast"] },
          { title: "WLAN für Halle und Produktion", text: "Für Lagerhallen, Werkstätten und landwirtschaftliche Betriebe.", bullets: ["Durchgehendes WLAN für Scanner, Tablets und Maschinen", "Robuste Geräte, zentral in einer App verwaltet", "Planung vor Ort mit Messung"] },
          { title: "Richtfunk zum Nebengebäude", text: "Für Stall, Werkstatt, Garage, Ferienhaus oder das Büro gegenüber.", bullets: ["Netzwerk per Funk statt Graben – verschlüsselt, ohne Abo", "Von wenigen hundert Metern bis zu mehreren Kilometern", "Im Nebengebäude: Internet, WLAN und Kameras"] },
        ],
      },
    ],
    after: [
      {
        kind: "table", id: "vergleich", title: "Welcher Richtfunk passt zu Ihrer Strecke?", lead: "Freie Sicht zwischen den beiden Punkten ist die wichtigste Voraussetzung. Wir prüfen die Strecke vor Ort.",
        table: {
          cols: ["Wire Cube Pro", "SXTsq 5 ax", "Device Bridge Pro", "Building Bridge"],
          rows: [
            ["Funk", "60 GHz, 5-GHz-Reserve", "5 GHz, Wi-Fi 6", "5 GHz, Wi-Fi 5", "60 GHz, 5-GHz-Reserve"],
            ["Reichweite", "bis 1 km (empfohlen bis ca. 500 m)", "laut Hersteller 3 bis über 10 km", "bis 5 km", "keine Angabe im Shop"],
            ["Geschwindigkeit", "–", "bis 1.200 Mbit/s Funkrate", "bis 867 Mbit/s", "bis 1,7 Gbit/s"],
            ["Pro Strecke", "2 Geräte, fertig gekoppelt", "1 Gerät – für eine Strecke 2 nötig", "2 Geräte – oder 1 Gerät mit UniFi-Access-Point", "2 Geräte, fertig gekoppelt"],
          ],
        },
      },
    ],
    faqTitle: "Häufige Fragen zu Hotspot und Richtfunk",
    faq: [
      ["Was brauche ich für Richtfunk?", "Freie Sicht zwischen den beiden Montagepunkten, an jedem Ende Strom über ein Netzwerkkabel (PoE) und eine stabile Halterung an Wand oder Mast. Bäume, Hügel oder Gebäude in der Linie stören die Verbindung."],
      ["60 GHz oder 5 GHz?", "60 GHz ist sehr schnell, aber für kurze Strecken gedacht und empfindlicher bei starkem Regen oder Schnee – deshalb haben Wire Cube Pro und Building Bridge eine 5-GHz-Reserve. 5 GHz schafft deutlich größere Entfernungen bei etwas weniger Tempo."],
      ["Wie funktionieren die Zugangscodes für Gäste?", "Gäste verbinden sich mit dem Gäste-WLAN, eine Anmeldeseite öffnet sich, und sie geben einen Code ein. Die Codes drucken Sie aus oder lassen sie an der Rezeption ausgeben – zeitlich begrenzt, wenn gewünscht."],
      ["Kommen Gäste an meine Firmendaten?", "Nein. Das Gäste-WLAN läuft in einem eigenen, abgetrennten Netz. Gäste kommen ins Internet, aber nicht an Ihre Computer, Kassen oder Kameras."],
    ],
    advice: { title: "Strecke prüfen und Gäste-WLAN planen lassen", text: "Wir sehen uns den Ort an, prüfen die Sichtverbindung für Richtfunk, planen die Access Points und richten Anmeldeseite und Zugangscodes ein. Den Preis nennen wir Ihnen nach dem kostenlosen Erstgespräch." },
  },

  smarthome: {
    hero: { h1: "Smart Home zum Nachrüsten – ohne Umbau.", text: "Strom messen, Licht automatisch schalten, sehen, wer klingelt, und das Wetter im Blick: mit Shelly, Reolink, SwitchBot und Ecowitt. Einfach einstecken oder einschrauben – oder wir richten alles für Sie ein.", cta: "Produkte ansehen", ghost: "Einrichtung anfragen",
      tags: [{ label: "Wetter", group: "wetter", pos: "left-[18%]" }, { label: "Türklingeln", group: "tuer", pos: "left-1/2" }, { label: "Strom messen", group: "strom", pos: "left-[82%]" }] },
    groups: [
      { key: "strom", label: "Steckdosen", re: /plug|steckdose|strip/i },
      { key: "licht", label: "Licht", re: /bulb|lampe|licht|glühbirne/i },
      { key: "tuer", label: "Türklingeln", re: /klingel|doorbell/i },
      { key: "wetter", label: "Wetter", re: /ecowitt|wetter/i },
    ],
    prodTitle: "Smart-Home-Produkte",
    prodLead: "Alles lässt sich ohne Elektriker nachrüsten. Auf Wunsch richten wir die Apps und Automationen für Sie ein.",
    before: [
      {
        kind: "cards", id: "einsatz", title: "Was Smart Home für Sie erledigt",
        items: [
          { icon: Plug, title: "Stromfresser finden", text: "Smarte Steckdosen messen den Verbrauch jedes Geräts – live am Handy." },
          { icon: Lightbulb, title: "Licht nach Plan", text: "Lampen schalten zur richtigen Zeit oder bei Abwesenheit – wirkt bewohnt." },
          { icon: BellRing, title: "Sehen, wer klingelt", text: "Video-Türklingel mit Bild aufs Handy – auch wenn Sie unterwegs sind." },
          { icon: CloudSun, title: "Wetter und Automationen", text: "Wind, Regen und Temperatur messen und darauf reagieren lassen." },
        ],
      },
    ],
    after: [
      {
        kind: "local", id: "lokal", title: "Läuft auch ohne Cloud",
        lead: "Shelly-Geräte kommen ohne Zusatz-Box aus und arbeiten im eigenen WLAN. Zeitpläne laufen weiter, auch wenn das Internet einmal ausfällt.",
        bullets: ["Kein Hub nötig – WLAN und Bluetooth eingebaut", "Matter: funktioniert auch mit Apple Home und Sprachassistenten", "Einbindung in Home Assistant möglich – alles in einer Oberfläche"],
        pairs: [["Verbrauch eines Geräts messen", "Shelly Plug S"], ["Mehrere Geräte am Schreibtisch", "Shelly Power Strip 4"], ["Lampe dimmen und planen", "Shelly Duo Bulb"], ["Klingel mit Bild aufs Handy", "Reolink Video-Türklingel"], ["Klingel mit Monitor im Haus", "SwitchBot Video-Türklingel"], ["Wetter für Automationen", "Ecowitt WS90"]],
      },
    ],
    faqTitle: "Häufige Fragen zu Smart Home",
    faq: [
      ["Brauche ich eine Zentrale oder einen Hub?", "Für Shelly-Geräte nicht – sie verbinden sich direkt mit Ihrem WLAN und lassen sich per App steuern. Eine gemeinsame Oberfläche für alles bietet zum Beispiel Home Assistant; das richten wir auf Wunsch ein."],
      ["Funktioniert das auch, wenn das Internet ausfällt?", "Zeitpläne und Szenen der Shelly-Geräte laufen lokal weiter. Nur die Steuerung von unterwegs braucht eine Internetverbindung."],
      ["Muss ein Elektriker kommen?", "Für Steckdosen, Zwischenstecker und Lampen nicht – einstecken oder einschrauben genügt. Bei einer Türklingel mit Netzteil hängt es vom vorhandenen Anschluss ab; das sehen wir uns gerne an."],
      ["Was bedeutet Matter?", "Ein gemeinsamer Smart-Home-Standard. Geräte mit Matter funktionieren mit Apple Home, Google Home und Amazon Alexa – Sie sind nicht an eine App gebunden."],
    ],
    advice: { title: "Smart Home einrichten lassen", text: "Wir montieren Türklingel und Wetterstation, verbinden alle Geräte mit Ihrem WLAN, richten Apps, Zeitpläne und Automationen ein – und binden alles auf Wunsch in Home Assistant ein. Den Preis nennen wir Ihnen nach dem kostenlosen Erstgespräch." },
  },

  "pc-hardware": {
    noBrand: true,
    hero: { h1: "PCs für Büro und Gaming – fertig gebaut und getestet.", text: "Wir stimmen Prozessor, Mainboard, Arbeitsspeicher und Kühlung aufeinander ab und testen jedes System vor der Übergabe. Für Ihren bestehenden PC gibt es vormontierte Aufrüstkits.", cta: "PCs ansehen", ghost: "Beratung anfragen", dark: true,
      art: [{ img: "/hero/cut-office.webp", pos: "left-[2%] h-[58%] z-[1]" }, { img: "/hero/cut-kit.webp", pos: "right-0 h-[50%] z-[1]" }, { img: "/hero/cut-gaming.webp", pos: "left-1/2 -translate-x-1/2 h-[74%] z-[2]" }],
      tags: [{ label: "Office", group: "office", pos: "left-[16%]" }, { label: "Gaming", group: "gaming", pos: "left-1/2" }, { label: "Aufrüstkit", group: "kit", pos: "left-[84%]" }] },
    groups: [
      { key: "office", label: "Office-PCs", re: /office|büro/i },
      { key: "gaming", label: "Gaming-PCs", re: /gaming|gamer|rtx|radeon rx/i },
      { key: "kit", label: "Aufrüstkits", re: /aufrüst/i },
    ],
    trust: [[Cpu, "Komponenten abgestimmt", "Mainboard, CPU, RAM und Kühlung passen zusammen – keine Kompatibilitätsrecherche für Sie."], [Gauge, "Belastungstest vor Auslieferung", "Prozessor und Speicher laufen vor der Übergabe unter Volllast."], [MapPin, "Ansprechpartner in der Region", "Einrichtung, Datenübernahme und Hilfe direkt aus Reichraming."]],
    prodTitle: "Fertig-PCs und Aufrüstkits",
    prodLead: "Fertig-PCs werden montiert und getestet ausgeliefert. Aufrüstkits kommen vormontiert mit aktuellem BIOS – Sie setzen sie nur noch in Ihr Gehäuse ein.",
    after: [
      {
        kind: "table", id: "vergleich", title: "Welcher PC passt zu Ihnen?", lead: "Kurz eingeordnet – im Zweifel fragen Sie uns, wir empfehlen ehrlich auch die günstigere Lösung.",
        table: {
          cols: ["Office-PC", "Gaming-PC", "Aufrüstkit"],
          rows: [
            ["Gedacht für", "Büro, Homeoffice, Buchhaltung, Schule", "Aktuelle Spiele in Full HD, Streaming", "Bestehenden PC auf neue Plattform bringen"],
            ["Grafik", "Im Prozessor integriert, leise und sparsam", "Eigene Grafikkarte", "Integrierte Radeon-Grafik"],
            ["Sie bekommen", "Fertig montierten, getesteten PC", "Fertig montierten, getesteten PC", "Mainboard, CPU und RAM vormontiert"],
          ],
        },
      },
      { kind: "services", id: "service", soft: true, title: "Service, Einrichtung & Reparatur", lead: "Zu jedem Fertig-PC dazubuchbar oder als eigener Auftrag – für PCs und Laptops, egal wo gekauft. Alle Leistungen mit Festpreisen auf unserer PC-Service-Seite." },
    ],
    faqTitle: "",
    faq: [],
    advice: { title: "Eigene Konfiguration oder mehrere PCs für Ihren Betrieb?", text: "Wir stellen Systeme nach Ihren Anforderungen zusammen – vom leisen Arbeitsplatz-PC bis zur Ausstattung für das ganze Büro, inklusive Einrichtung, Datenübernahme und Netzwerk. Für Firmen und Behörden erstellen wir individuelle Angebote.", button: "Individuelles Angebot anfragen" },
  },
};
CATEGORY_CONTENT["smart-home"] = CATEGORY_CONTENT.smarthome;

const WRAP = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";
const H2 = "font-display font-semibold text-3xl sm:text-4xl text-[#111216] leading-tight";
const LEAD = "text-lg text-slate-600 leading-relaxed max-w-[62ch] mt-3";

export function ContentBlock({ b, serviceOptions }: { b: Block; serviceOptions?: ConfiguratorOption[] }) {
  if (b.kind === "services" && !(serviceOptions && serviceOptions.length)) return null;
  return (
    <section id={b.id} className={`scroll-mt-40 py-16 sm:py-24 ${b.soft ? "bg-slate-50" : ""}`} aria-labelledby={`${b.id}-h`}>
      <div className={WRAP}>
        {b.kind === "local" ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
            <div>
              <h2 id={`${b.id}-h`} className={H2}>{b.title}</h2>
              <p className={LEAD}>{b.lead}</p>
              <ul className="mt-6 grid gap-3">
                {b.bullets.map((t) => <li key={t} className="flex gap-3 text-[17px] text-slate-700"><Check className="w-5 h-5 text-[#c8102e] shrink-0 mt-0.5" />{t}</li>)}
              </ul>
            </div>
            <div className="rounded-[22px] border border-black/[.08] bg-white divide-y divide-black/[.06]" aria-label="Welches Gerät wofür">
              {b.pairs.map(([need, dev]) => (
                <div key={need} className="flex flex-wrap items-center justify-between gap-2 px-6 py-4">
                  <b className="font-display font-medium text-[#111216]">{need}</b>
                  <span className="text-slate-600">{dev}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <h2 id={`${b.id}-h`} className={H2}>{b.title}</h2>
            {"lead" in b && b.lead && <p className={LEAD}>{b.lead}</p>}

            {b.kind === "steps" && (
              <ol className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10">
                {b.items.map((s, i) => (
                  <li key={s.tag} className="relative bg-white border border-black/[.08] rounded-[20px] p-6">
                    <span className="inline-block text-sm font-medium text-[#ab0310] bg-[#fdf0f1] rounded-full px-3 py-1">{s.tag}</span>
                    <h3 className="font-display font-semibold text-xl text-[#111216] mt-4">{s.title}</h3>
                    <p className="text-slate-600 mt-2">{s.text}</p>
                    {s.ex && <p className="text-sm text-slate-500 mt-3">{s.ex}</p>}
                    {i < b.items.length - 1 && <ArrowRight className="hidden md:block absolute -right-[18px] top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" aria-hidden="true" />}
                  </li>
                ))}
              </ol>
            )}

            {b.kind === "cards" && (
              <div className={`grid grid-cols-1 sm:grid-cols-2 ${b.items.length === 4 && !b.items[0].bullets ? "lg:grid-cols-4" : ""} gap-5 mt-10`}>
                {b.items.map((c) => (
                  <div key={c.title} className="bg-white border border-black/[.08] rounded-[20px] p-6 flex flex-col gap-2">
                    {c.icon && <span className="grid place-items-center w-12 h-12 rounded-[14px] bg-[#fdf0f1] text-[#ab0310] mb-1"><c.icon className="w-6 h-6" strokeWidth={1.7} /></span>}
                    <h3 className="font-display font-semibold text-xl text-[#111216]">{c.title}</h3>
                    <p className="text-slate-600">{c.text}</p>
                    {c.bullets && (
                      <ul className="mt-2 grid gap-2">
                        {c.bullets.map((t) => <li key={t} className="flex gap-2.5 text-slate-700"><Check className="w-5 h-5 text-[#c8102e] shrink-0 mt-0.5" />{t}</li>)}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}

            {b.kind === "table" && (
              <div tabIndex={0} role="region" aria-label={b.title ? `Tabelle: ${b.title}` : "Vergleichstabelle"} className="mt-10 overflow-x-auto rounded-[20px] border border-black/[.08] bg-white focus-visible:outline-2 focus-visible:outline-[#ab0310]">
                <table className="w-full min-w-[640px] text-left text-[15px]">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="p-4 w-[18%]"><span className="sr-only">Merkmal</span></th>
                      {b.table.cols.map((c) => <th key={c} scope="col" className="p-4 font-display font-semibold text-[#111216]">{c}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[.06]">
                    {b.table.rows.map(([label, ...cells]) => (
                      <tr key={label}>
                        <th scope="row" className="p-4 font-medium text-slate-500 align-top">{label}</th>
                        {cells.map((c, i) => <td key={i} className="p-4 text-[#111216] align-top">{c}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {b.kind === "services" && serviceOptions && <ServiceTeaser options={serviceOptions} />}
          </>
        )}
      </div>
    </section>
  );
}

// Service-Preisliste: nach Themen gruppiert (anhand der Namen), Stundensätze mit Einheit.
const SERVICE_GROUPS: { title: string; icon: React.ElementType; match: RegExp }[] = [
  { title: "Diagnose & Reparatur", icon: Wrench, match: /diagnose|reparatur|viren|reinigung|optimierung/i },
  { title: "Installation & Aufrüstung", icon: Cpu, match: /windows|neuinstallation|ssd|ram|aufrüstung|zusammenstellung|neubau/i },
  { title: "Daten & Sicherheit", icon: ShieldCheck, match: /daten|backup|sicherheit/i },
  { title: "E-Mail & Microsoft 365", icon: Mail, match: /mail|microsoft\s*365|office\s*365|\bm365\b|spam|outlook|exchange|domain/i },
  { title: "Vor Ort & Fernhilfe", icon: MapPin, match: /fernwartung|vor-ort|vor ort|einweisung|anfahrt/i },
];
// Einheit aus dem Namen, z. B. „(pro Stunde)“ → „/ Std.“, „(pro Arbeitsplatz)“ → „/ Arbeitsplatz“
const UNIT_RE = /\s*\((?:pro|je)\s+([^)]{2,30})\)/i;
// Reihenfolge der Zuordnung: E-Mail-Themen zuerst, damit z. B. „Spamfilter … Sicherheit“ zu E-Mail kommt
const MATCH_ORDER = ["E-Mail & Microsoft 365", "Diagnose & Reparatur", "Installation & Aufrüstung", "Daten & Sicherheit", "Vor Ort & Fernhilfe"];

function serviceLabel(name: string) {
  const m = name.match(UNIT_RE);
  const raw = m ? m[1].trim() : "";
  const unit = !raw ? "" : /^(stunde|std\.?)$/i.test(raw) ? "Std." : raw;
  return { title: name.replace(UNIT_RE, "").trim(), unit };
}
function servicePrice(price: number, unit: string) {
  if (!price) return "inklusive";
  const n = Number.isInteger(price) ? `${price} €` : `${formatPrice(price)} €`;
  return unit ? `${n} / ${unit}` : n;
}

export function groupServices(options: ConfiguratorOption[]) {
  const groups = SERVICE_GROUPS.map((g) => ({ ...g, items: [] as ConfiguratorOption[] }));
  const rest: ConfiguratorOption[] = [];
  const ordered = MATCH_ORDER.map((t) => groups.find((g) => g.title === t)).filter(Boolean) as typeof groups;
  for (const o of options) {
    const g = ordered.find((x) => x.match.test(o.name));
    (g ? g.items : rest).push(o);
  }
  return [...groups.filter((g) => g.items.length), ...(rest.length ? [{ title: "Weitere Leistungen", icon: Plus, match: /./, items: rest }] : [])];
}

/** Kurzfassung für die PC-Hardware-Seite: Themen mit „ab“-Preis und Link zur Service-Seite. */
function ServiceTeaser({ options }: { options: ConfiguratorOption[] }) {
  const groups = groupServices(options);
  return (
    <>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
        {groups.map((g) => {
          const prices = g.items.map((o) => o.price).filter((n) => n > 0);
          const min = prices.length ? Math.min(...prices) : 0;
          return (
            <a key={g.title} href={`/pc-service/#${slugId(g.title)}`} className="reveal-up group flex items-center gap-4 bg-white border border-black/[.08] rounded-[18px] p-5 no-underline transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-[#ab0310]/25 hover:shadow-[0_24px_50px_-32px_rgba(17,18,22,.45)]">
              <span className="grid place-items-center w-11 h-11 rounded-xl bg-[#fdf0f1] text-[#ab0310] shrink-0 transition-colors group-hover:bg-[#ab0310] group-hover:text-white"><g.icon className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" /></span>
              <span className="flex-1 min-w-0">
                <span className="block font-display font-semibold text-[17px] text-[#111216]">{g.title}</span>
                <span className="block text-sm text-slate-600">{g.items.length} Leistungen{min ? <> · ab <span className="whitespace-nowrap">{min} €</span></> : null}</span>
              </span>
              <ArrowRight className="w-4 h-4 text-[#ab0310] shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </a>
          );
        })}
      </div>
      <a href="/pc-service/" className="mt-6 inline-flex items-center gap-2 min-h-12 px-6 rounded-full bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold no-underline">
        Alle Leistungen &amp; Preise <ArrowRight className="w-4 h-4" />
      </a>
    </>
  );
}

export const slugId = (t: string) => t.toLowerCase().replace(/&/g, "und").replace(/[äöüß]/g, (c) => ({ ä: "ae", ö: "oe", ü: "ue", ß: "ss" }[c] as string)).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function ServiceList({ options, showCta = true }: { options: ConfiguratorOption[]; showCta?: boolean }) {
  const all = groupServices(options);
  return (
    <>
      <div className="grid lg:grid-cols-2 gap-5 mt-10 items-start">
        {all.map((g) => (
          <div key={g.title} id={slugId(g.title)} className="reveal-up scroll-mt-40">
          <div className="group h-full bg-white border border-black/[.08] rounded-[22px] p-5 sm:p-6 transition-[translate,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-[#ab0310]/25 hover:shadow-[0_28px_60px_-34px_rgba(17,18,22,.45)]">
            <div className="flex items-center gap-3 mb-2">
              <span className="grid place-items-center w-10 h-10 rounded-xl bg-[#fdf0f1] text-[#ab0310] shrink-0 transition-[background-color,color,rotate,scale] duration-300 group-hover:bg-[#ab0310] group-hover:text-white group-hover:-rotate-6 group-hover:scale-110"><g.icon className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" /></span>
              <h3 className="font-display font-semibold text-xl text-[#111216]">{g.title}</h3>
            </div>
            <ul>
              {g.items.map((o) => {
                const { title, unit } = serviceLabel(o.name);
                return (
                  <li key={o.id} className="group/row -mx-3 px-3 py-3.5 rounded-xl border-b border-black/[.06] last:border-b-0 transition-colors hover:bg-[#fdf0f1]/45">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-semibold text-[#111216]">{title}</span>
                      <span className="shrink-0 whitespace-nowrap font-display font-semibold text-[#ab0310] tabular-nums">{servicePrice(o.price, unit)}</span>
                    </div>
                    <div className="flex items-end justify-between gap-4 mt-1">
                      {o.spec ? <p className="text-[15px] text-slate-600 leading-relaxed max-w-[56ch]">{o.spec}</p> : <span />}
                      <a href={`/kontakt/?leistung=${encodeURIComponent(title)}`} className="shrink-0 inline-flex items-center gap-1 py-1.5 text-sm font-semibold text-[#ab0310] hover:text-[#86020c] no-underline" aria-label={`${title} anfragen`}>
                        Anfragen <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/row:translate-x-1" aria-hidden="true" />
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          </div>
        ))}
      </div>
      {showCta && <div className="reveal-up glow-dark relative overflow-hidden text-white rounded-[24px] mt-8 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="font-display font-semibold text-2xl leading-snug">PC macht Probleme oder soll schneller werden?</p>
          <p className="text-[#d4d5dc] mt-1.5 max-w-[56ch]">Beschreiben Sie kurz, worum es geht – wir melden uns meist innerhalb eines Werktags. Vor Ort im Bezirk Steyr-Land oder per Fernwartung.</p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <a href="/kontakt/" className="group/cta inline-flex items-center justify-center gap-2 min-h-12 px-7 rounded-full bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold no-underline shadow-[0_12px_28px_-12px_rgba(171,3,16,.8)] transition-[background-color,translate] hover:-translate-y-0.5">
            Service anfragen <ArrowRight className="w-4 h-4 transition-transform group-hover/cta:translate-x-1" />
          </a>
          <a href="tel:+43725521100" className="inline-flex items-center justify-center gap-2 min-h-12 px-6 rounded-full glass-chip hover:bg-white/20 text-white font-semibold no-underline">
            <Phone className="w-4 h-4" /> +43 7255 211 00
          </a>
        </div>
      </div>}
    </>
  );
}

export function CategoryFaq({ title, faq }: { title: string; faq: [string, string][] }) {
  if (!faq.length) return null;
  return (
    <section id="faq" className="scroll-mt-40 py-16 sm:py-24 bg-slate-50" aria-labelledby="faq-h">
      <div className={WRAP}>
        <h2 id="faq-h" className={H2}>{title}</h2>
        <div className="max-w-[860px] mt-8">
          {faq.map(([q, a]) => (
            <details key={q} className="group border-b border-black/10">
              <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer min-h-16 flex items-center justify-between gap-4 py-3 font-display font-medium text-lg text-[#111216]">
                {q}<Plus className="w-5 h-5 shrink-0 text-[#ab0310] transition-transform group-open:rotate-45" aria-hidden="true" />
              </summary>
              <p className="text-slate-600 pb-5 max-w-[70ch]">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CategoryAdvice({ title, text, button, onRequest }: { title: string; text: string; button?: string; onRequest: () => void }) {
  return (
    <section id="beratung" className="scroll-mt-40 glow-dark text-white py-16 sm:py-24" aria-labelledby="b2b-h">
      <div className={`${WRAP} grid grid-cols-1 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,.7fr)] gap-10 items-center`}>
        <div>
          <h2 id="b2b-h" className="font-display font-semibold text-3xl sm:text-4xl leading-tight">{title}</h2>
          <p className="text-lg text-[#d4d5dc] mt-4 max-w-[62ch]">{text}</p>
        </div>
        <div className="rounded-[22px] p-6 bg-white/[.07] border border-white/15 backdrop-blur-xl">
          <ul className="grid gap-3 mb-5">
            <li className="flex items-center gap-3"><Phone className="w-5 h-5 text-[#ff8a95]" /><a href="tel:+43725521100" className="hover:underline">+43 7255 211 00</a></li>
            <li className="flex items-center gap-3"><Mail className="w-5 h-5 text-[#ff8a95]" /><a href="mailto:support@it-market.at" className="hover:underline">support@it-market.at</a></li>
          </ul>
          <button onClick={onRequest} className="w-full bg-[#ab0310] hover:bg-[#86020c] text-white font-semibold px-6 py-3.5 rounded-full cursor-pointer transition-colors">
            {button || "Kostenlose Erstberatung anfragen"}
          </button>
        </div>
      </div>
    </section>
  );
}

export function TrustStrip({ items }: { items?: [React.ElementType, string, string][] }) {
  if (!items || !items.length) return null;
  return (
    <section aria-label="Vorteile" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
      {items.map(([Icon, t, d]) => (
        <div key={t} className="flex gap-4 items-start">
          <span className="grid place-items-center w-11 h-11 rounded-xl bg-[#ab0310]/[.08] text-[#ab0310] shrink-0"><Icon className="w-5 h-5" /></span>
          <div>
            <h2 className="font-display font-medium text-[17px] text-[#111216]">{t}</h2>
            <p className="text-slate-600 mt-1">{d}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
