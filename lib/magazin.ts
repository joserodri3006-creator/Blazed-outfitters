export type ArticleCategory = "Lifestyle" | "Mode" | "Grow" | "Community";

export interface Article {
  slug: string;
  wpSlug: string;
  category: ArticleCategory;
  title: string;
  teaser: string;
  seoDescription?: string; // overrides teaser for meta description (120-155 chars)
  date: string;            // ISO date string
  readingTime: number;     // minutes
  featured?: boolean;
}

export interface WpPost {
  id: number;
  date: string;
  slug: string;
  title: { rendered: string };
  content: { rendered: string };
  excerpt: { rendered: string };
  _embedded?: {
    "wp:featuredmedia"?: Array<{
      source_url: string;
      alt_text: string;
      media_details?: { width: number; height: number };
    }>;
  };
}

export const ARTICLES: Article[] = [
  {
    slug: "black-week-cannabis-szene-angebote-vergleichen",
    wpSlug: "black-week-cannabis-szene-angebote-vergleichen",
    category: "Community",
    title: "Black Week in der Cannabis-Szene: Angebote richtig vergleichen",
    teaser: "Black Week bringt viele Angebote aus Grow, CBD, Zubehör und Lifestyle. Worauf es beim Vergleichen wirklich ankommt.",
    seoDescription: "Black Week in der Cannabis-Szene: Angebote aus Grow, CBD, Zubehör und Lifestyle sinnvoll vergleichen und bewusste Kaufentscheidungen treffen.",
    date: "2026-11-11",
    readingTime: 5,
    featured: true,
  },
  {
    slug: "quality-over-hype-faire-produktion",
    wpSlug: "quality-over-hype-faire-produktion",
    category: "Community",
    title: "Quality over Hype: Warum wir auf Biobaumwolle und faire Produktion setzen",
    teaser: "Billig produzieren bedeutet fast immer, dass irgendwo gespart wird. Warum wir uns bewusst für Biobaumwolle und faire Produktion entschieden haben, auch wenn das nicht die günstigste Wahl ist.",
    seoDescription: "Faire Produktion und Biobaumwolle bei Blazed Outfitters: Warum Qualität für uns kein Marketingwort ist und was das für nachhaltige Streetwear bedeutet.",
    date: "2026-10-04",
    readingTime: 5,
    featured: true,
  },
  {
    slug: "kolumbien-deutschland-wurzeln",
    wpSlug: "kolumbien-deutschland-wurzeln",
    category: "Community",
    title: "Zwischen Kolumbien und Deutschland: Die Wurzeln hinter Blazed Outfitters",
    teaser: "Kolumbianische Wurzeln, deutsche Streetwear-Szene: Wie zwei Kulturen die Identität von Blazed Outfitters prägen und warum wir unsere Herkunft nicht vergessen.",
    seoDescription: "Kolumbianische Wurzeln treffen deutsche Streetwear-Kultur: Wie Blazed Outfitters beide Welten verbindet und eine eigene, internationale Sprache entwickelt.",
    date: "2026-08-29",
    readingTime: 5,
    featured: true,
  },
  {
    slug: "legalisierung-was-hat-sich-geaendert",
    wpSlug: "legalisierung-was-hat-sich-geaendert",
    category: "Community",
    title: "Was hat sich seit der Legalisierung wirklich geändert?",
    teaser: "Ein Jahr nach der Teillegalisierung: Was sich für Konsumenten, die Community und den Alltag tatsächlich verändert hat – und was noch fehlt.",
    seoDescription: "Was hat sich seit der Cannabis-Legalisierung in Deutschland wirklich geändert? Besitz, Anbau, Social Clubs und Community-Alltag – ein ehrlicher Überblick.",
    date: "2026-07-14",
    readingTime: 5,
  },
  {
    slug: "mary-jane-messe",
    wpSlug: "mary-jane-messe",
    category: "Lifestyle",
    title: "Mary Jane 2026 – Was du über Deutschlands größte Cannabis-Messe wissen musst",
    teaser: "Einmal im Jahr kommen Tausende zusammen, um Cannabis als Kultur, Business und Lifestyle zu feiern. Alles, was du über die Mary Jane wissen musst.",
    seoDescription: "Mary Jane 2026: Deutschlands größte Cannabis-Messe in Berlin. Was dich erwartet, Tipps für den Besuch und das richtige Outfit für den Messetag.",
    date: "2026-05-18",
    readingTime: 5,
    featured: true,
  },
  {
    slug: "streetwear-der-zukunft",
    wpSlug: "magazin-streetwear-der-zukunft",
    category: "Mode",
    title: "Blazed Outfitters – Streetwear der Zukunft",
    teaser: "Wie sieht die Streetwear der Zukunft aus? Entdecke, wie Nachhaltigkeit, Community & Subkultur die Szene verändern.",
    seoDescription: "Blazed Outfitters denkt Streetwear neu: 100% Bio-Baumwolle, nachhaltige Produktion & kreative Designs. Mode als Statement für Freiheit und Community.",
    date: "2025-09-23",
    readingTime: 3,
    featured: true,
  },
  {
    slug: "der-420-lifestyle",
    wpSlug: "der-420-lifestyle-was-bedeutet-er-wirklich",
    category: "Lifestyle",
    title: "Der 420 Lifestyle – Was bedeutet er wirklich?",
    teaser: "Der Begriff 420 ist längst nicht mehr nur ein Zahlencode – er steht für eine ganze Bewegung, einen Lifestyle und eine Einstellung zum Leben.",
    seoDescription: "Was bedeutet 420 wirklich? Herkunft, Philosophie & Werte des 420-Lifestyles: Gemeinschaft, Kreativität, Achtsamkeit und Cannabis-Kultur erklärt.",
    date: "2024-04-20",
    readingTime: 5,
  },
  {
    slug: "nachhaltige-mode",
    wpSlug: "nachhaltige-mode-mehr-als-ein-trend",
    category: "Mode",
    title: "Nachhaltige Mode: Mehr als ein Trend",
    teaser: "Fast Fashion boomt, aber der Preis für Umwelt und Menschen ist hoch. Nachhaltige Mode setzt auf Qualität, Fairness und Langlebigkeit.",
    seoDescription: "Fast Fashion schadet Umwelt und Menschen. Warum nachhaltige Mode mehr als ein Trend ist – und wie du mit Blazed Outfitters bewusst Streetwear trägst.",
    date: "2024-03-15",
    readingTime: 4,
  },
  {
    slug: "cannabis-kreativitaet",
    wpSlug: "cannabis-kreativitaet-wie-bewusster-konsum-inspiration-foerdern-kann",
    category: "Lifestyle",
    title: "Cannabis & Kreativität",
    teaser: "Kreativität entsteht nicht unter Druck, sondern im richtigen Moment. Warum weniger Kontrolle oft zu besseren Ideen führt.",
    seoDescription: "Wie Cannabis Kreativität fördert: Warum weniger Kontrolle zu besseren Ideen führt. Über Flow, freies Denken und Kreativität als Haltung beim Schaffen.",
    date: "2025-12-29",
    readingTime: 5,
  },
  {
    slug: "420-playlists",
    wpSlug: "die-besten-420-playlists",
    category: "Lifestyle",
    title: "Die besten Songs für deine 420-Session",
    teaser: "Ob chillige Reggae-Beats, smoothe Lo-Fi-Sounds oder psychedelische Rock-Hymnen – die richtige Musik macht deine 420-Session noch intensiver.",
    seoDescription: "Die besten Songs für deine 420-Session: Reggae, Hip-Hop, Psychedelic Rock & Chill-Elektro. Playlists mit Bob Marley, Pink Floyd, Tame Impala & mehr.",
    date: "2025-02-06",
    readingTime: 4,
  },
  {
    slug: "nachhaltiger-hanfanbau",
    wpSlug: "nachhaltiger-hanfanbau-umweltfreundliche-techniken",
    category: "Grow",
    title: "Nachhaltiger Anbau",
    teaser: "Du willst kräftige Pflanzen züchten, ohne die Umwelt zu belasten? Nachhaltiger Hanfanbau ist genau das Richtige für dich.",
    seoDescription: "Hanf nachhaltig anbauen: Bio-Dünger, Wassersparen & Schädlingsbekämpfung ohne Chemie. Umweltfreundliche Techniken für bessere Ernte und gesunden Boden.",
    date: "2025-02-05",
    readingTime: 6,
  },
  {
    slug: "potstop-cannabis-community",
    wpSlug: "magazin-potstop-die-plattform-fuer-die-cannabis-community",
    category: "Community",
    title: "PotStop – Die Plattform für die Cannabis Community",
    teaser: "Suchst du neue Shops, coole Events oder News aus der Szene? Potspot.info ist dein Treffpunkt für alles, was die Cannabis Community bewegt.",
    seoDescription: "PotStop: Das 420-Verzeichnis für die Cannabis Community. Shops, Events, Blog & Netzwerk auf potspot.info. Alles rund um Cannabis auf einen Blick.",
    date: "2025-08-09",
    readingTime: 4,
  },
];

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}

export function getRelated(slug: string, category: ArticleCategory, count = 2): Article[] {
  return ARTICLES.filter((a) => a.slug !== slug && a.category === category).slice(0, count);
}

const WP_BASE = "https://backend.blazedoutfitters.com/wp-json/wp/v2";

export async function getWpPost(wpSlug: string): Promise<WpPost | null> {
  try {
    const res = await fetch(
      `${WP_BASE}/posts?slug=${wpSlug}&_embed=wp:featuredmedia`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    const data: WpPost[] = await res.json();
    return data[0] ?? null;
  } catch {
    return null;
  }
}

export const CATEGORY_STYLES: Record<ArticleCategory, string> = {
  Lifestyle: "bg-[#1A7A7A] text-paper",
  Mode:      "bg-[#6B3FA0] text-paper",
  Grow:      "bg-sage text-paper",
  Community: "bg-[#B8A040] text-ink",
};

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}
