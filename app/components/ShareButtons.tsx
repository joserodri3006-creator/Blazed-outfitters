'use client';

import { useState } from "react";

export default function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  function copyLink() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const encodedUrl   = typeof window !== "undefined" ? encodeURIComponent(window.location.href) : "";
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span
        className="text-[9px] tracking-[0.4em] uppercase text-paper/30 mr-2"
        style={{ fontFamily: "var(--font-col-body)" }}
      >
        Teilen:
      </span>

      {/* Copy link */}
      <button
        onClick={copyLink}
        className="inline-flex items-center gap-2 h-9 px-4 border border-paper/20 hover:border-paper/50 font-body text-[10px] tracking-widest uppercase text-paper/50 hover:text-paper transition-colors"
      >
        {copied ? "Kopiert ✓" : "Link kopieren"}
      </button>

      {/* WhatsApp */}
      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 h-9 px-4 border border-paper/20 hover:border-paper/50 font-body text-[10px] tracking-widest uppercase text-paper/50 hover:text-paper transition-colors"
      >
        WhatsApp
      </a>

      {/* X / Twitter */}
      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 h-9 px-4 border border-paper/20 hover:border-paper/50 font-body text-[10px] tracking-widest uppercase text-paper/50 hover:text-paper transition-colors"
      >
        X / Twitter
      </a>
    </div>
  );
}
