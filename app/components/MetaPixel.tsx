'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: (...args: unknown[]) => void;
  }
}

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const CONSENT_KEY = 'cookie_consent';
const INTERNAL_KEY = 'blazed_internal_traffic';

export default function MetaPixel() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(INTERNAL_KEY) === '1') return;
    if (localStorage.getItem(CONSENT_KEY) === 'all') setEnabled(true);
    function onConsent(e: Event) {
      if ((e as CustomEvent).detail === 'all' && localStorage.getItem(INTERNAL_KEY) !== '1') setEnabled(true);
    }
    window.addEventListener('cookie_consent', onConsent);
    return () => window.removeEventListener('cookie_consent', onConsent);
  }, []);

  if (!PIXEL_ID || !enabled) return null;

  return (
    <>
      <Script id="meta-pixel-init" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
        n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${PIXEL_ID}');
        fbq('track', 'PageView');`}
      </Script>
    </>
  );
}
