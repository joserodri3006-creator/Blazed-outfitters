'use client';

import { useState, useEffect } from "react";
import shopConfig from "@/shop.config";

const promo = shopConfig.promo!;

export default function PromoBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!sessionStorage.getItem(promo.storageKey)) {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    sessionStorage.setItem(promo.storageKey, "1");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside
      className="fixed bottom-5 right-4 z-40 w-[min(19rem,calc(100vw-2rem))] rounded-[2rem] border-2 border-[#0a0a0f]/15 px-5 py-4 shadow-[0_18px_50px_rgba(0,0,0,0.28)] sm:bottom-7 sm:right-7"
      style={{ backgroundColor: promo.bgColor, color: promo.textColor }}
      role="complementary"
      aria-label="Rabattaktion"
    >
      <div className="pointer-events-none absolute -bottom-2 left-10 h-5 w-5 rotate-45 border-b-2 border-r-2 border-[#0a0a0f]/15" style={{ backgroundColor: promo.bgColor }} aria-hidden="true" />
      <button
        onClick={dismiss}
        aria-label="Rabatt-Hinweis schließen"
        className="absolute right-3 top-2 flex h-6 w-6 items-center justify-center text-lg leading-none opacity-60 transition-opacity hover:opacity-100"
      >
        ×
      </button>
      <a href={promo.href} className="relative block pr-4">
        <p className="font-body text-[10px] font-semibold uppercase tracking-[0.22em] opacity-70">Blazed Outfitters</p>
        <p className="mt-1 font-heading text-3xl leading-none">{promo.discountPercent} % Rabatt</p>
        <p className="mt-2 font-body text-xs leading-relaxed">Code <strong className="font-semibold tracking-[0.12em]">{promo.code}</strong> im Checkout verwenden.</p>
        <p className="mt-3 font-body text-[9px] font-semibold uppercase tracking-[0.2em] underline underline-offset-4">Zum Shop →</p>
      </a>
    </aside>
  );
}
