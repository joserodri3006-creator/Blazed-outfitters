'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';

const ENV_GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const CONSENT_KEY = 'cookie_consent';
const DOMAIN_GA_IDS: Record<string, string> = {
  'itaba.de': 'G-ZS3VFZD56H',
  'www.itaba.de': 'G-ZS3VFZD56H',
};

export default function GoogleAnalytics() {
  const [consented, setConsented] = useState(false);
  const [gaId, setGaId] = useState<string | undefined>(ENV_GA_ID);

  useEffect(() => {
    setGaId(ENV_GA_ID || DOMAIN_GA_IDS[window.location.hostname]);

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

  if (!gaId || !consented) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${gaId}', { anonymize_ip: true });
          (window.__blazedPendingGaEvents || []).forEach(([name, params]) => gtag('event', name, params));
          window.__blazedPendingGaEvents = [];
        `}
      </Script>
    </>
  );
}
