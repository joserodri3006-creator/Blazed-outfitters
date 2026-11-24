declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    fbq?: (...args: unknown[]) => void;
  }
}

function push(name: string, params: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag === 'function') window.gtag('event', name, params);
  if (typeof window.fbq === 'function') {
    const metaEvent: Record<string, string> = {
      view_item: 'ViewContent',
      add_to_cart: 'AddToCart',
      begin_checkout: 'InitiateCheckout',
      purchase: 'Purchase',
      sign_up: 'Lead',
    };
    const mapped = metaEvent[name];
    if (mapped) window.fbq('track', mapped, { value: params.value, currency: params.currency, content_ids: params.items });
  }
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

/**
 * GA4 standard e-commerce "purchase" event. Fire exactly once per completed
 * order (see app/checkout/danke/page.tsx for the dedupe guard using
 * transaction_id in localStorage — GA4 does not dedupe server-side).
 */
export function trackPurchase(order: {
  orderId: string | number;
  value: number;
  items: {
    id: number;
    name: string;
    price: string;
    quantity: number;
    category?: string;
  }[];
  coupon?: string;
}) {
  push('purchase', {
    transaction_id: String(order.orderId),
    currency: 'EUR',
    value: order.value,
    ...(order.coupon ? { coupon: order.coupon } : {}),
    items: order.items.map((i) => ({
      item_id: String(i.id),
      item_name: i.name,
      price: i.price,
      quantity: i.quantity,
      item_category: i.category,
    })),
  });
}

/**
 * Generic UI click tracking for elements that aren't already covered by a
 * dedicated event (view_item, add_to_cart, begin_checkout, ...). Fired by
 * <ClickTracker> via a delegated document click listener on any element
 * carrying a `data-track` attribute. Reported to GA4 as `select_content`
 * (the recommended event name for "user selected content"), which shows up
 * in Explorations broken down by `content_type` / `item_id`.
 */
export function trackClick(label: string, contentType = 'cta') {
  push('select_content', {
    content_type: contentType,
    item_id: label,
  });
}
