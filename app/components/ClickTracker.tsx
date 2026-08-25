'use client';

import { useEffect } from 'react';
import { trackClick } from '@/lib/analytics';

/**
 * Global click tracking via event delegation. Any element (or ancestor
 * within 5 levels) carrying `data-track="label"` fires a GA4
 * `select_content` event with that label as `item_id`. Optional
 * `data-track-type` overrides the default `content_type` of "cta".
 *
 * This answers "where do people click" inside GA4 itself (Explorations →
 * Freiform, dimension `item_id`) without needing a separate heatmap tool.
 * Mount once in the root layout — no props, no per-page wiring needed.
 */
export default function ClickTracker() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      let el = e.target as HTMLElement | null;
      let depth = 0;
      while (el && depth < 5) {
        const label = el.getAttribute('data-track');
        if (label) {
          trackClick(label, el.getAttribute('data-track-type') ?? 'cta');
          return;
        }
        el = el.parentElement;
        depth++;
      }
    }
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
