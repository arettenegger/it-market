import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
