// Nur für den Build: rendert eine Seite als fertiges HTML (gleiches Markup wie im Browser),
// damit Text und Layout sofort sichtbar sind, bevor JavaScript geladen ist.
import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import App from "./App";

async function renderOnce(path: string, seed: Record<string, unknown>): Promise<string> {
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <App ssrPath={path} ssrSeed={seed as any} />
    </StrictMode>,
    // Große Suspense-Bereiche sonst als versteckter Block + Skript ausgeben ("Lädt…" ohne JS).
    { progressiveChunkSize: Number.POSITIVE_INFINITY },
  );
  const chunks: Buffer[] = [];
  for await (const c of prelude) chunks.push(typeof c === "string" ? Buffer.from(c) : c);
  return Buffer.concat(chunks).toString("utf8");
}

// Zweimal rendern: Beim ersten Durchlauf werden die nachgeladenen Seitenteile (React.lazy)
// aufgelöst. Der zweite Durchlauf liefert dann fertiges HTML ohne "Lädt…"-Platzhalter,
// das auch ohne JavaScript vollständig sichtbar ist.
export async function render(path: string, seed: Record<string, unknown>): Promise<string> {
  let html = await renderOnce(path, seed);
  for (let i = 0; i < 2 && /<!--\$\?-->/.test(html); i++) html = await renderOnce(path, seed);
  return html;
}
