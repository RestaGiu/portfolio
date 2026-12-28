"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import SplitReveal from "./animata/preloader/split-reveal";
import { useLocale } from "./LocaleProvider";

// The opening plays once per session. This flag survives client-side navigation; the session
// key survives reloads, and app/layout.tsx reads it before the first paint.
let hasPlayed = false;
const sessionKey = "resta-giuliano-opened";
const playedBefore = () => document.documentElement.dataset.opened !== undefined;
const never = () => () => {};

export function SitePreloader() {
  const { content } = useLocale();
  const [isNavigation] = useState(() => hasPlayed);
  const isRepeatVisit = useSyncExternalStore(never, playedBefore, () => false);
  const preparePage = useCallback(async ({ report, signal }: { report: (progress: { loaded: number; total: number }) => void; signal: AbortSignal }) => {
    report({ loaded: 0, total: 1 });

    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
    ]);

    if (!signal.aborted) {
      report({ loaded: 1, total: 1 });
    }
  }, []);

  // The opening locks scrolling, so the browser cannot reach a #section on load. Go there once it ends.
  const goToHash = useCallback(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "instant" })));
  }, []);

  const finish = useCallback(() => {
    try { window.sessionStorage.setItem(sessionKey, "1"); } catch { /* storage unavailable: it plays again next time */ }
    goToHash();
  }, [goToHash]);

  useEffect(() => {
    if (!hasPlayed && playedBefore()) goToHash();
    hasPlayed = true;
  }, [goToHash]);

  if (isNavigation || isRepeatVisit) return null;

  return (
    <SplitReveal
      lockScroll
      backgroundColor="var(--deep)"
      foregroundColor="var(--white)"
      holdMs={120}
      progressFadeMs={180}
      revealDuration={0.72}
      onComplete={finish}
    >
      <SplitReveal.Task run={preparePage} />
      <SplitReveal.Overlay className="site-preloader" aria-label={content.ui.loadingPortfolio}>
        <SplitReveal.Shutter side="top" />
        <SplitReveal.Shutter side="bottom" />
        <SplitReveal.Progress>
          {({ progress }) => (
            <div className="site-preloader-content" role="status">
              <span className="site-preloader-mark" aria-hidden="true">Resta Giuliano</span>
              <div className="site-preloader-label"><span>{content.ui.preloader}</span><strong>{progress}%</strong></div>
              <span className="site-preloader-track"><i style={{ transform: `scaleX(${progress / 100})` }} /></span>
            </div>
          )}
        </SplitReveal.Progress>
      </SplitReveal.Overlay>
    </SplitReveal>
  );
}
