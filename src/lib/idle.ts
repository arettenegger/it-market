// Wartet, bis die Seite fertig geladen ist und der Browser kurz Luft hat.
// Das schwere Firebase-SDK (ca. 175 KB gezippt) wird erst danach geladen, damit es auf dem
// Handy nicht mit Schriften, CSS und React um die Bandbreite konkurriert (schnellerer Seitenaufbau).
export const idleGate: Promise<void> = new Promise((resolve) => {
  if (typeof window === "undefined") return resolve();
  const run = () => {
    const ric = (window as any).requestIdleCallback as undefined | ((cb: () => void, o?: { timeout: number }) => void);
    if (ric) ric(() => resolve(), { timeout: 2000 });
    else setTimeout(resolve, 600);
  };
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
});
