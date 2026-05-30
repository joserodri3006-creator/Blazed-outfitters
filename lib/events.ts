export type EventConfig = {
  slug: string;
  name: string;
  headline: string;
  subline: string;
  code: string;
  discount: string;
  shopUrl: string;
  instagramHandle: string;
  active: boolean;
};

export const events: EventConfig[] = [
  {
    slug: "canlife-friends",
    name: "Canlife & Friends",
    headline: "Culture Over Hype.",
    subline: "Schön dass du bei dem Canlife & Friends Event warst.",
    code: "BLAZED420",
    discount: "15%",
    shopUrl: "/shop",
    instagramHandle: "@blazedoutfitters",
    active: true,
  },
  {
    slug: "mary-jane-2026",
    name: "Mary Jane Berlin 2026",
    headline: "Culture Over Hype.",
    subline: "Schön dass du auf der Mary Jane Berlin 2026 warst.",
    code: "MARYJANE15",
    discount: "15%",
    shopUrl: "/shop",
    instagramHandle: "@blazedoutfitters",
    active: true,
  },
];

export function getEvent(slug: string): EventConfig | null {
  return events.find((e) => e.slug === slug && e.active) ?? null;
}
