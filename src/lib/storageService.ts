import { storage } from "./firebase";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";

/**
 * Zentrale Upload-Helfer für Firebase Storage.
 *
 * Bilder werden als echte Dateien in Firebase Storage gespeichert; in
 * Firestore / im Shop landet nur noch die zurückgegebene Download-URL.
 * Dadurch bleibt das Firestore-Dokument klein (kein Base64) und es wird
 * nichts mehr lokal im Browser gespeichert.
 */

function randomId(): string {
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

/**
 * Verkleinert & komprimiert ein Bild im Browser zu einem WebP-Blob
 * (Fallback JPEG). Gibt bei Vektor-/Nicht-Rasterformaten die Originaldatei
 * zurück (z. B. SVG).
 */
/**
 * Sucht den Bereich des Bildes, der nicht einfarbiger Hintergrund ist
 * (weiß/hellgrau oder transparent, gemessen an den Ecken).
 * Gibt null zurück, wenn es keinen nennenswerten Rand gibt.
 */
function findContentBox(img: HTMLImageElement): { x: number; y: number; w: number; h: number } | null {
  const W = img.naturalWidth || img.width;
  const H = img.naturalHeight || img.height;
  if (!W || !H) return null;
  // Zum Messen verkleinert arbeiten (schnell auch bei großen Fotos)
  const scale = Math.min(1, 600 / Math.max(W, H));
  const w = Math.max(1, Math.round(W * scale));
  const h = Math.max(1, Math.round(H * scale));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data;
  const at = (x: number, y: number) => (y * w + x) * 4;
  const corners = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)];
  const transparentBg = corners.every((i) => d[i + 3] < 16);
  const bg = [0, 1, 2].map((k) => Math.round(corners.reduce((s, i) => s + d[i + k], 0) / 4));
  // Nur bei hellem, einfarbigem Hintergrund zuschneiden (Produktfotos)
  if (!transparentBg && (Math.min(...bg) < 225 || corners.some((i) => Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 30))) return null;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = at(x, y);
      const isContent = transparentBg
        ? d[i + 3] > 24
        : d[i + 3] > 24 && Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 36;
      if (isContent) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  // Etwas Luft lassen (4 % der Motivgröße)
  const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.04);
  minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad); maxY = Math.min(h - 1, maxY + pad);
  const box = { x: minX / scale, y: minY / scale, w: (maxX - minX + 1) / scale, h: (maxY - minY + 1) / scale };
  // Lohnt sich nur, wenn mindestens 8 % Rand wegfallen
  if (box.w * box.h > W * H * 0.92) return null;
  return { x: Math.round(box.x), y: Math.round(box.y), w: Math.min(W, Math.round(box.w)), h: Math.min(H, Math.round(box.h)) };
}

export async function compressImageToBlob(
  file: Blob,
  maxSize = 1000,
  quality = 0.85,
  preserveAlpha = false,
  trimBorder = false
): Promise<Blob> {
  // SVGs / GIFs nicht durch die Canvas jagen (würde Animation/Vektor zerstören)
  if (file.type === "image/svg+xml" || file.type === "image/gif") {
    return file;
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = dataUrl;
  });

  // Optional: weißen/transparenten Rand um das Motiv entfernen (Produktfotos)
  const crop = trimBorder ? findContentBox(img) : null;
  const src = crop || { x: 0, y: 0, w: img.width, h: img.height };

  let width = src.w;
  let height = src.h;
  if (width > height) {
    if (width > maxSize) {
      height = Math.round((height * maxSize) / width);
      width = maxSize;
    }
  } else {
    if (height > maxSize) {
      width = Math.round((width * maxSize) / height);
      height = maxSize;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  // Bei Logos/Grafiken mit transparentem Hintergrund NICHT weiß auffüllen,
  // sonst geht die Transparenz verloren (WebP kann Alpha speichern).
  if (!preserveAlpha) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, src.x, src.y, src.w, src.h, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b), "image/webp", quality);
  });
  if (blob) return blob;

  // JPEG kann keine Transparenz – bei preserveAlpha lieber Originaldatei behalten.
  if (preserveAlpha) return file;

  const jpegBlob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b), "image/jpeg", Math.min(quality, 0.82));
  });
  return jpegBlob || file;
}

/**
 * Lädt ein Bild (komprimiert) nach Firebase Storage hoch und gibt die
 * öffentliche Download-URL zurück.
 */
export async function uploadImageToStorage(
  file: File,
  folder = "uploads",
  maxSize = 1000,
  quality = 0.85,
  preserveAlpha = false,
  trimBorder = false
): Promise<string> {
  const blob = await compressImageToBlob(file, maxSize, quality, preserveAlpha, trimBorder);
  const ext =
    blob.type === "image/webp"
      ? "webp"
      : blob.type === "image/jpeg"
      ? "jpg"
      : blob.type === "image/svg+xml"
      ? "svg"
      : blob.type === "image/gif"
      ? "gif"
      : "img";
  const path = `${folder}/${randomId()}.${ext}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, blob, { contentType: blob.type || "image/webp" });
  return await getDownloadURL(storageRef);
}

/**
 * Lädt eine beliebige Datei (z. B. Video) unverändert nach Firebase Storage
 * hoch und gibt die Download-URL zurück.
 */
export async function uploadFileToStorage(
  file: File,
  folder = "uploads"
): Promise<string> {
  const extMatch = file.name.match(/\.([a-zA-Z0-9]+)$/);
  const ext = extMatch ? extMatch[1].toLowerCase() : "bin";
  const path = `${folder}/${randomId()}.${ext}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file, { contentType: file.type || undefined });
  return await getDownloadURL(storageRef);
}

/**
 * Lädt ein bereits als Base64-Data-URL vorliegendes Bild nach Firebase Storage
 * hoch und gibt die Download-URL zurück. Ist der Wert keine data:-URL (z. B.
 * schon eine http-URL oder leer), wird er unverändert zurückgegeben.
 *
 * Wird u. a. beim CSV-Import verwendet: Produkte, deren Bild als Base64 in der
 * Datei steckt, werden so nach Storage ausgelagert (nur die URL landet in
 * Firestore) – damit bleibt das Firestore-Dokument klein.
 */
export async function uploadDataUrlToStorage(
  dataUrl: string,
  folder = "products"
): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith("data:")) return dataUrl;
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const type = blob.type || "image/webp";
  const ext = type.includes("webp")
    ? "webp"
    : type.includes("png")
    ? "png"
    : type.includes("jpeg") || type.includes("jpg")
    ? "jpg"
    : type.includes("gif")
    ? "gif"
    : "img";
  const path = `${folder}/${randomId()}.${ext}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, blob, { contentType: type });
  return await getDownloadURL(storageRef);
}

/**
 * Kopiert ein Bild von einer beliebigen (externen) URL nach Firebase Storage,
 * komprimiert es dabei und gibt die neue Storage-URL zurück.
 *
 * Wird u. a. für Blogbilder genutzt, die von Drittanbietern (z. B. WorkRocket)
 * kommen – so werden sie unabhängig vom externen Anbieter und klein gerechnet.
 * - Leere Werte / bereits-Storage-URLs werden unverändert zurückgegeben.
 * - Base64-Data-URLs werden an uploadDataUrlToStorage weitergereicht.
 * - Schlägt der Download fehl (z. B. fehlendes CORS), wirft die Funktion –
 *   der Aufrufer soll dann die Original-URL behalten.
 */
export async function uploadImageUrlToStorage(
  url: string,
  folder = "blog",
  maxSize = 1200,
  quality = 0.82
): Promise<string> {
  if (!url) return url;
  if (url.startsWith("data:")) return uploadDataUrlToStorage(url, folder);
  if (url.includes("firebasestorage.googleapis.com")) return url;

  const res = await fetch(url);
  if (!res.ok) throw new Error("Download fehlgeschlagen: HTTP " + res.status);
  const raw = await res.blob();
  const blob = await compressImageToBlob(raw, maxSize, quality);
  const type = blob.type || "image/webp";
  const ext = type.includes("webp")
    ? "webp"
    : type.includes("png")
    ? "png"
    : type.includes("jpeg") || type.includes("jpg")
    ? "jpg"
    : type.includes("svg")
    ? "svg"
    : type.includes("gif")
    ? "gif"
    : "img";
  const path = `${folder}/${randomId()}.${ext}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, blob, { contentType: type });
  return await getDownloadURL(storageRef);
}

/**
 * Löscht eine zuvor hochgeladene Datei anhand ihrer Download-URL.
 * Fehler werden geschluckt (z. B. wenn die Datei bereits weg ist oder es
 * sich um eine externe URL handelt).
 */
export async function deleteFromStorageByUrl(url: string): Promise<void> {
  if (!url || !url.includes("firebasestorage.googleapis.com")) return;
  try {
    const storageRef = ref(storage, url);
    await deleteObject(storageRef);
  } catch (e) {
    // ignorieren – nicht kritisch
  }
}
