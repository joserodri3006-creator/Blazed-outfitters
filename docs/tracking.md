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
| `purchase` | Stripe/PaymentIntent success → `/checkout/danke` | Client-side, `app/checkout/danke/page.tsx` — `trackPurchase()`. Deduped via `blazed_purchase_fired` in localStorage so a page refresh doesn't double-count. Order data is stashed in `blazed_pending_order` right before payment (survives redirect-based methods like Klarna). |
| `sign_up` | Newsletter form submit | `NewsletterForm.tsx` + `NewsletterPopup.tsx` — `trackNewsletterSignup()` |
| `search` | Search submit | `lib/analytics.ts` — `trackSearch()` (wired up when search is implemented) |
| `cross_sell_click` | Related product card click | `RelatedProductLink.tsx` — `trackEvent()` |
| `select_content` | Any element with `data-track="label"` | Global click delegation via `<ClickTracker />` in `app/layout.tsx` + `lib/analytics.ts` — `trackClick()`. Currently wired on: main nav links (desktop+mobile), cart "Zur Kasse", checkout "Jetzt bezahlen". Add `data-track="my_label"` to any element to track it — no extra code needed. |

## Internal traffic exclusion

For founder/device testing, open the live shop once with `?blazed_internal=1`.
That stores a local internal-traffic flag and prevents GA4, Clarity, and Meta Pixel
from loading on that browser. To re-enable measurement on that browser, open
`?blazed_internal=0`. This only prevents future events from that browser; it does
not remove historical GA4 data.

## Meta Pixel

`app/components/MetaPixel.tsx` is consent-gated and ready for the standard
`PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`, and `Lead`
events. Set `NEXT_PUBLIC_META_PIXEL_ID` in the deployment environment to activate
it. Without the Pixel ID, no Meta script is loaded.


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
