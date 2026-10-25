# Tracking & Analytics

## Platform

Google Analytics 4 via `lib/analytics.ts`. All helpers are safe to call without gtag loaded (no errors if GA4 is not initialized).

## Events

| Event | Trigger | Implementation |
|-------|---------|----------------|
| `view_item` | Product page mount | `ProductDetail.tsx` — `trackViewItem()` |
| `add_to_cart` | Add to cart button click | `ProductDetail.tsx` — `trackAddToCart()` |
| `begin_checkout` | "Zur Kasse" click in cart | `app/cart/page.tsx` — `trackBeginCheckout()` |
| `purchase` | Stripe webhook success | Server-side only for order fulfillment; GA4 fires client-side after successful payment. |
| `purchase` | Stripe/PaymentIntent success → `/checkout/danke` | Client-side, `app/checkout/danke/page.tsx` — `trackPurchase()`. Deduped via `blazed_purchase_fired` in localStorage. Order data is stashed in `blazed_pending_order` before payment and uses the Stripe PaymentIntent ID as a stable transaction ID for Founder OS only orders. If GA4 has not finished loading, events wait in `__blazedPendingGaEvents` and flush after `gtag('config')`. |
| `sign_up` | Newsletter form submit | `NewsletterForm.tsx` + `NewsletterPopup.tsx` — `trackNewsletterSignup()` |
| `search` | Search submit | `lib/analytics.ts` — `trackSearch()` (wired up when search is implemented) |
| `cross_sell_click` | Related product card click | `RelatedProductLink.tsx` — `trackEvent()` |
| `select_content` | Any element with `data-track="label"` | Global click delegation via `<ClickTracker />` in `app/layout.tsx` + `lib/analytics.ts` — `trackClick()`. Currently wired on: main nav links (desktop+mobile), cart "Zur Kasse", checkout "Jetzt bezahlen". Add `data-track="my_label"` to any element to track it — no extra code needed. |

## Heatmaps & Session Recordings (Microsoft Clarity)

`app/components/MicrosoftClarity.tsx` — free, unlimited, complements GA4's
numeric events with actual visual click/scroll heatmaps and session replays.
Same cookie-consent gate as GA4.

**Setup:** create a free project at https://clarity.microsoft.com (use the
`blazedoutfitters@gmail.com` Google account), copy the Project ID, set
`NEXT_PUBLIC_CLARITY_ID` in the deployment environment. No code changes
needed — the component already checks for the env var and no-ops if unset.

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

- [ ] Coupon code not stored in PaymentIntent metadata (server log only — no GA4 coupon event beyond what's now passed client-side into `purchase`)
- [ ] Affiliate sale attribution requires coupon-to-affiliate mapping (currently just a log)
- [ ] No affiliate dashboard or reporting
- [ ] `search` event not wired up yet — no search UI exists
