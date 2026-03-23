'use client';

import { useState } from "react";

interface Props {
  permalink: string;
  sizes: string[];
  inStock: boolean;
}

export default function ProductActions({ permalink, sizes, inStock }: Props) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  return (
    <div>
      {/* Size selector */}
      {sizes.length > 0 && (
        <div className="mb-8">
          <p className="font-body text-[10px] tracking-[0.25em] uppercase text-ink3 mb-3">
            Größe
          </p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size === selectedSize ? null : size)}
                className={[
                  "font-body text-xs tracking-widest uppercase min-w-[3rem] h-11 px-3 border transition-colors",
                  selectedSize === size
                    ? "border-ink bg-ink text-paper"
                    : "border-paper3 text-ink hover:border-ink",
                ].join(" ")}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <a
        href={permalink}
        target="_blank"
        rel="noopener noreferrer"
        className={[
          "flex items-center justify-center w-full h-14 font-body text-xs tracking-[0.2em] uppercase transition-colors",
          inStock
            ? "bg-ink text-paper hover:bg-ink3"
            : "bg-paper3 text-ink3 pointer-events-none",
        ].join(" ")}
        aria-disabled={!inStock}
      >
        {inStock ? "In den Warenkorb" : "Ausverkauft"}
      </a>
    </div>
  );
}
