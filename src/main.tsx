import {StrictMode} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerWebMcpTools, setWebMcpProducts } from './lib/webmcp';

// WebMCP-Werkzeuge sofort beim Laden registrieren (Produkte aus dem eingebetteten Seed,
// App.tsx aktualisiert die Liste, sobald alle Produkte aus Firestore da sind).
try {
  const seed = JSON.parse(document.getElementById('__APP_DATA__')?.textContent || '{}');
  setWebMcpProducts(seed.products || []);
} catch { /* kein Seed */ }
registerWebMcpTools();

const rootEl = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);
// Vom Build vorgerendertes React-Markup (data-ssr) übernehmen statt neu aufzubauen:
// kein Flackern, Inhalt bleibt sichtbar, während Seitenteile nachladen.
if (rootEl.hasAttribute('data-ssr') && rootEl.firstElementChild) {
  hydrateRoot(rootEl, app, { onRecoverableError: (e) => console.debug('Hydration:', (e as Error)?.message) });
} else {
  createRoot(rootEl).render(app);
}
