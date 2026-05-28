# Tracking & Analytics

## Platform

Google Analytics 4 via `lib/analytics.ts`. All helpers are safe to call without gtag loaded (no errors if GA4 is not initialized).

## Events

| Event | Trigger | Implementation |
|-------|---------|----------------|
| `view_item` | Product page mount | `ProductDetail.tsx` — `trackViewItem()` |
| `add_to_cart` | Add to cart button click | `ProductDetail.tsx` — `trackAddToCart()` |
| `begin_checkout` | "Zur Kasse" click in cart | `app/cart/page.tsx` — `trackBeginCheckout()` |
| `purchase` | Stripe webhook success | Server-side only — not yet in GA4, see TODO |
| `sign_up` | Newsletter form submit | `NewsletterForm.tsx` + `NewsletterPopup.tsx` — `trackNewsletterSignup()` |
| `search` | Search submit | `lib/analytics.ts` — `trackSearch()` (wired up when search is implemented) |
| `cross_sell_click` | Related product card click | `RelatedProductLink.tsx` — `trackEvent()` |

## Affiliate Tracking

**Tracking link:** `GET /api/affiliate/track?code=CODE&redirect=/shop`

Server-side logs the visit (`[affiliate] visit { code, ts, ua }`) and redirects to the shop. For proper attribution, affiliates should use UTM parameters on all links:

```
?utm_source=affiliate&utm_medium=social&utm_campaign=AFFILIATE_CODE
```

GA4 captures UTM parameters automatically on session start.

## Coupon Tracking

When a WooCommerce order is created with a coupon, the server logs:

```
[analytics] coupon_used { coupon: "CODE10", orderId: 12345 }
```

This is server-side only. For GA4 coupon tracking, pass the coupon code to the PaymentIntent metadata and fire the event client-side on the success page (TODO).

## UTM Parameters

Standard affiliate UTM setup:
- `utm_source=affiliate`
- `utm_medium=social` (or `email`, `story`, etc.)
- `utm_campaign=AFFILIATE_CODE`

GA4 automatically attributes sessions with these parameters to the correct campaign.

## Consent

**TODO:** No cookie consent / GDPR banner is currently implemented. Before going live with GA4, a consent management solution (e.g. Cookiebot, Usercentrics, or a custom banner) must be added. GA4 should be initialized conditionally based on consent.

## TODO / Gaps

- [ ] `purchase` event not firing in GA4 (Stripe webhook is server-side — needs client-side event on success page)
- [ ] No GDPR consent banner — GA4 fires without user consent
- [ ] Coupon code not stored in PaymentIntent metadata (server log only — no GA4 coupon event)
- [ ] Affiliate sale attribution requires coupon-to-affiliate mapping (currently just a log)
- [ ] No affiliate dashboard or reporting
