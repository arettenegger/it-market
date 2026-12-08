// Festplatten als Zubehör zu NAS-Systemen.
// Eine Festplatte ist ein Produkt der NAS-Kategorie, dessen Name nach Laufwerk klingt
// (z. B. „WD Red Plus 8 TB NAS-Festplatte“, „Seagate IronWolf 4 TB“, „Samsung 990 Pro SSD“).
import type { Product } from "../types";

export const DRIVE_RE = /festplatte|\bhdd\b|\bssd\b|ironwolf|\bwd red\b|red plus|red pro|\bn300\b|\bexos\b|\bnvme-ssd\b|\bm\.2[- ]ssd\b/i;
const NAS_MODEL_RE = /\bDXP\d|\bDS\d{3}|\bF\d-\d|\bNAS-System|\b\d-?Bay\b|Schächte/i;

export const isDrive = (p: Pick<Product, "name">) => DRIVE_RE.test(p.name || "") && !NAS_MODEL_RE.test(p.name || "");

/** Anzahl der Festplatten-Schächte aus dem Namen (DXP4800 → 4, DS224+ → 2, F4-425 → 4, „2-Bay“ → 2). */
export function baysOf(p: Pick<Product, "name">): number | null {
  const n = p.name || "";
  const m =
    n.match(/\bDXP(\d)\d{3}/i) || n.match(/\bDS(\d)\d{2}/i) || n.match(/\bF(\d)-\d/i) ||
    n.match(/\b(\d)-?Bay\b/i) || n.match(/\b(\d)\s*(?:Festplatten-)?Schächte/i);
  const b = m ? Number(m[1]) : NaN;
  return b >= 1 && b <= 12 ? b : null;
}

/** Kapazität in TB aus dem Namen („8 TB“, „8TB“, „500 GB“ → 0,5). */
export function capacityTB(p: Pick<Product, "name">): number | null {
  const n = p.name || "";
  const tb = n.match(/(\d+(?:[.,]\d+)?)\s?TB\b/i);
  if (tb) return Number(tb[1].replace(",", "."));
  const gb = n.match(/(\d+)\s?GB\b/i);
  return gb ? Number(gb[1]) / 1000 : null;
}
