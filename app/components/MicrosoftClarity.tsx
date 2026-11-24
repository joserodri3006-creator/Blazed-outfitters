'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';

const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID;
const CONSENT_KEY = 'cookie_consent';
const INTERNAL_KEY = 'blazed_internal_traffic';

/**
 * Microsoft Clarity: free heatmaps + session recordings, complements GA4's
 * numeric reports with actual visual click/scroll behavior. Gated behind the
 * same cookie consent as GoogleAnalytics.tsx.
 *
 * Setup: create a free project at https://clarity.microsoft.com, copy its
 * Project ID, set NEXT_PUBLIC_CLARITY_ID in the environment.
 */
export default function MicrosoftClarity() {
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(INTERNAL_KEY) === '1') return;
    if (localStorage.getItem(CONSENT_KEY) === 'all') {
      setConsented(true);
      return;
    }

    function onConsent(e: Event) {
      if ((e as CustomEvent).detail === 'all') setConsented(true);
    }

    window.addEventListener('cookie_consent', onConsent);
    return () => window.removeEventListener('cookie_consent', onConsent);
  }, []);

  if (!CLARITY_ID || !consented) return null;

  return (
    <Script id="ms-clarity-init" strategy="afterInteractive">
      {`
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${CLARITY_ID}");
      `}
    </Script>
  );
}
