declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

function push(name: string, params: Record<string, unknown>) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', name, params);
}

export function trackViewItem(product: {
  id: number;
  name: string;
  price: string;
  category?: string;
}) {
  push('view_item', {
    currency: 'EUR',
    value: parseFloat(product.price || '0'),
    items: [
      {
        item_id: String(product.id),
        item_name: product.name,
        price: product.price,
        item_category: product.category,
      },
    ],
  });
}

export function trackAddToCart(item: {
  id: number;
  name: string;
  price: string;
  quantity: number;
  category?: string;
}) {
  push('add_to_cart', {
    currency: 'EUR',
    value: parseFloat(item.price || '0') * item.quantity,
    items: [
      {
        item_id: String(item.id),
        item_name: item.name,
        price: item.price,
        quantity: item.quantity,
        item_category: item.category,
      },
    ],
  });
}

export function trackBeginCheckout(total: number) {
  push('begin_checkout', { currency: 'EUR', value: total });
}

export function trackNewsletterSignup() {
  push('sign_up', { method: 'newsletter' });
}

export function trackSearch(term: string) {
  push('search', { search_term: term });
}

export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  push(name, params);
}
