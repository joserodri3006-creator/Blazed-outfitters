'use client';

import { useState, useEffect } from "react";

export default function PromoBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!sessionStorage.getItem("promo-blazed420-dismissed")) {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    sessionStorage.setItem("promo-blazed420-dismissed", "1");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      className="relative w-full flex items-center justify-center px-10"
      style={{ backgroundColor: "#c8f030", minHeight: "40px" }}
      role="banner"
    >
      {/* Desktop */}
      <p
        className="hidden sm:block text-ink text-[11px] font-bold tracking-[0.18em] uppercase leading-none"
        style={{ fontFamily: "var(--font-col-heading)" }}
      >
        🌿 420 LAUNCH SPECIAL — 20% auf alles mit Code{" "}
        <span
          className="inline-block bg-ink text-[#c8f030] px-2 py-0.5 mx-1"
          style={{ fontFamily: "var(--font-col-body)", letterSpacing: "0.2em" }}
        >
          BLAZED420
        </span>
        · Gültig bis 30.04.
      </p>

      {/* Mobile */}
      <p
        className="sm:hidden text-ink text-[10px] font-bold tracking-[0.1em] uppercase leading-none"
        style={{ fontFamily: "var(--font-col-heading)" }}
      >
        🌿 420 SPECIAL — Code{" "}
        <span
          className="inline-block bg-ink text-[#c8f030] px-1.5 py-0.5 mx-0.5"
          style={{ fontFamily: "var(--font-col-body)", letterSpacing: "0.15em" }}
        >
          BLAZED420
        </span>
        · -20%
      </p>

      <button
        onClick={dismiss}
        aria-label="Banner schließen"
        className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center text-ink/50 hover:text-ink transition-colors text-xl leading-none"
      >
        ×
      </button>
    </div>
  );
}
