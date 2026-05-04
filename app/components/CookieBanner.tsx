'use client';

import { useEffect, useState } from "react";

const STORAGE_KEY = "cookie_consent";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setVisible(true);
    }
  }, []);

  function accept(value: "all" | "necessary") {
    localStorage.setItem(STORAGE_KEY, value);
    window.dispatchEvent(new CustomEvent("cookie_consent", { detail: value }));
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 bg-paper border-t border-paper3 shadow-[0_-4px_24px_rgba(0,0,0,0.08)]">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <p className="font-body text-sm text-ink3 leading-relaxed flex-1">
          Wir verwenden Cookies, um dein Erlebnis zu verbessern.{" "}
          <a href="/cookies" className="underline underline-offset-2 hover:text-ink transition-colors">
            Mehr erfahren
          </a>
        </p>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => accept("necessary")}
            className="font-body text-xs tracking-[0.2em] uppercase h-10 px-6 border border-ink3 text-ink3 hover:border-ink hover:text-ink transition-colors"
          >
            Nur notwendige
          </button>
          <button
            onClick={() => accept("all")}
            className="font-body text-xs tracking-[0.2em] uppercase h-10 px-6 bg-ink text-paper hover:bg-sage transition-colors"
          >
            Alle akzeptieren
          </button>
        </div>
      </div>
    </div>
  );
}
