'use client';

import { useState, useEffect } from 'react';
import { trackNewsletterSignup } from '@/lib/analytics';

const SESSION_KEY = 'nl_popup_shown';

export default function NewsletterPopup() {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (sessionStorage.getItem(SESSION_KEY)) return;

    const isMobile = window.innerWidth < 640;
    const delay = isMobile ? 15000 : 10000;

    function show() {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      setVisible(true);
      sessionStorage.setItem(SESSION_KEY, '1');
    }

    function onScroll() {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total > 0 && window.scrollY / total >= 0.4) show();
    }

    const timer = setTimeout(show, delay);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus('success');
        setEmail('');
        trackNewsletterSignup();
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-ink/70 backdrop-blur-sm"
      onClick={() => setVisible(false)}
    >
      <div
        className="relative bg-ink border border-paper/15 w-full max-w-md p-8 sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={() => setVisible(false)}
          aria-label="Schließen"
          className="absolute top-4 right-4 font-body text-2xl leading-none text-paper/35 hover:text-paper transition-colors"
        >
          ×
        </button>

        <p className="font-body text-[9px] tracking-[0.4em] uppercase text-[#c8f030] mb-3">
          Inner Circle
        </p>
        <h2
          className="text-3xl sm:text-4xl text-paper leading-tight mb-3"
          style={{ fontFamily: 'var(--font-col-heading)' }}
        >
          15 % auf deine<br />erste Bestellung
        </h2>
        <p className="font-body text-sm text-paper/50 mb-7 leading-relaxed">
          Trage dich ein und erhalte Zugang zu neuen Drops, limitierten Pieces und Community-Aktionen.
        </p>

        {status === 'success' ? (
          <p className="font-body text-sm text-[#c8f030] py-3">
            Danke! Schau in dein Postfach. ✓
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="deine@email.de"
              className="h-12 px-5 bg-transparent border border-paper/20 text-paper font-body text-sm placeholder:text-paper/30 focus:outline-none focus:border-paper/50 transition-colors"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="h-12 bg-[#c8f030] text-ink font-body text-xs tracking-[0.3em] uppercase hover:brightness-105 transition-all disabled:opacity-60"
            >
              {status === 'loading' ? '…' : '15 % sichern'}
            </button>
            {status === 'error' && (
              <p className="font-body text-xs text-red-400">
                Etwas ist schiefgelaufen. Bitte versuche es erneut.
              </p>
            )}
          </form>
        )}

        <p className="font-body text-[10px] text-paper/25 mt-5 text-center tracking-wide">
          Jederzeit abmeldbar · DSGVO-konform
        </p>
      </div>
    </div>
  );
}
