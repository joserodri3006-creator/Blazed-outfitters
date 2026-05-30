This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Event Tracking

Der QR-Code auf Flyern und Druckmaterialien zeigt immer auf `blazedoutfitters.com/event`. Der Redirect-Ziel ändert sich per ENV-Variable — kein neuer Druck notwendig.

**Kampagnenname wechseln (< 1 Minute):**

1. Vercel Dashboard → Projekt → Settings → Environment Variables
2. `EVENT_CAMPAIGN` auf neuen Wert setzen, z.B. `cannafest-berlin`
3. Redeploy auslösen (Deployments → Redeploy latest)

Der Link `blazedoutfitters.com/event` leitet dann weiter zu:
```
blazedoutfitters.com/?utm_source=flyer&utm_medium=print&utm_campaign=cannafest-berlin
```

**Ergebnisse in GA4 sehen:**
Reports → Acquisition → Traffic acquisition → Dimension auf "Session campaign" filtern → nach `utm_campaign`-Wert suchen.

**Beispiel-Kampagnennamen:**
- `mary-jane-2026` — Mary Jane Berlin, Juni 2026
- `cannafest-berlin` — Cannafest Berlin
- `street-market-ffm` — Street Market Frankfurt

**Fallback:** Wenn `EVENT_CAMPAIGN` nicht gesetzt ist, wird `utm_campaign=event` verwendet.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
