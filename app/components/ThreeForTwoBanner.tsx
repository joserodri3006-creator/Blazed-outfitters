'use client';

import { useCart } from "@/context/CartContext";

export default function ThreeForTwoBanner() {
  const { saleItemCount, threeForTwoDiscount, threeForTwoFreeItems } = useCart();

  if (saleItemCount === 0) return null;

  const remaining = 3 - (saleItemCount % 3);
  const isActive = threeForTwoDiscount > 0;

  if (isActive) {
    const freeItemName = threeForTwoFreeItems[0]?.name ?? "Artikel";
    return (
      <div className="bg-[#EEF4EE] border border-[rgba(34,85,34,0.3)] px-4 py-3 flex items-center gap-3">
        <span className="text-[#1a5c1a] text-lg">🎁</span>
        <div>
          <p className="font-body text-sm font-semibold text-[#1a5c1a]">
            3 für 2 aktiv — 1 Artikel gratis!
          </p>
          <p className="font-body text-xs text-[#2d7a2d] mt-0.5">
            Dein günstigster Sale-Artikel ({freeItemName.slice(0, 30)}{freeItemName.length > 30 ? '…' : ''}) wird kostenlos.{' '}
            <span className="font-semibold">−€{threeForTwoDiscount.toFixed(2)}</span>
          </p>
        </div>
      </div>
    );
  }

  // Progress banner
  const remainingToShow = remaining === 3 ? 2 : remaining; // wenn saleCount=1 -> noch 2, wenn=2 -> noch 1
  return (
    <div className="bg-[#F9F6EE] border border-[rgba(180,140,40,0.35)] px-4 py-3 flex items-center gap-3">
      <span className="text-[#b8860b] text-lg">🛍️</span>
      <div>
        <p className="font-body text-sm font-semibold text-[#8a6500]">
          3 für 2 — Sale-Aktion
        </p>
        <p className="font-body text-xs text-[#a07800] mt-0.5">
          Noch <span className="font-semibold">{remainingToShow} Sale-Artikel</span> und dein günstigster ist gratis!
        </p>
      </div>
    </div>
  );
}
