export interface Collection {
  slug: string;
  name: string;
  tagline: string;
  teaser: string;
  story: string[];
  badge?: string;
  wcTag: string | null;       // null = Community (external redirect)
  externalUrl?: string;
  photo: string;
  accentColor: string;        // CSS color for subtle tinting
  subCategories?: string[];   // optional filter tabs (REDEFINED)
  lookbookPhotos?: string[];  // editorial lifestyle shots
}

export const COLLECTIONS: Collection[] = [
  {
    slug: "just-blazed",
    name: "JUST BLAZED.",
    tagline: "No explanation needed.",
    teaser:
      "Cleanes Design. Klare Statements. Eine Streetwear-Kollektion für deinen eigenen Weg.",
    story: [
      "JUST BLAZED. steht für die Freiheit, deinen eigenen Style zu leben — ohne dich erklären zu müssen.",
      "Minimalistische Pieces, starke Statements und urbane Attitude. Deine Regeln. Deine Haltung.",
      "No explanation. Just attitude.",
    ],
    badge: "Newest",
    wcTag: "just-blazed",
    photo: "https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/f720a0db-feac-4dc6-a815-222f018a6540/JB_Back_mit_Model.jpg",
    accentColor: "#c8f030",
  },
  {
    slug: "redefined",
    name: "REDEFINED.",
    tagline: "A shift in context.",
    teaser:
      "Nicht alles, was sichtbar ist, wird verstanden. Minimal Pieces. Statement Pieces. Essentials.",
    story: [
      "420 war ein Code. Heute ist es Kontext. REDEFINED. steht für Kultur, Identität und Normalität — neu definiert.",
      "Kein Hype. Keine Stereotypen. Nur Präsenz. Balance. Kleidung, die nichts erklärt und nichts entschuldigt.",
      "Jedes Stück in dieser Kollektion ist ein Vokabular. Für die, die keine Bühne brauchen — aber trotzdem gesehen werden.",
    ],
    badge: "Newest",
    wcTag: "redefined",
    photo: "/photos/editorial.jpg",
    accentColor: "#1C1914",
    subCategories: ["Essentials", "Minimal", "Culture"],
    lookbookPhotos: [
      "/photos/redefined-1.jpg",
      "/photos/redefined-2.jpg",
      "/photos/redefined-3.jpg",
    ],
  },
  {
    slug: "timeless",
    name: "Timeless",
    tagline: "Bleibt. Immer.",
    teaser:
      "Minimalistisches Design trifft auf Premium-Qualität. Deine Basics für jeden Moment.",
    story: [
      "Die Timeless-Kollektion ist inspiriert von minimalistischen Designs, die Eleganz und Komfort vereinen.",
      "Premium-Qualität in neutralen Farben — für jede Gelegenheit. Stücke, die mit dir wachsen statt nach einer Saison verschwinden.",
      "Kein Trend. Kein Ablaufdatum. Einfach gut.",
    ],
    wcTag: "timeless",
    photo: "/photos/hero.jpg",
    accentColor: "#4A6B52",
  },
  {
    slug: "blazed-ritual",
    name: "The Blazed Ritual",
    tagline: "Celebrate the culture.",
    teaser:
      "420 ist kein Datum. Es ist ein Ritual. Limitierte Pieces für bewusste Momente.",
    story: [
      "Jedes Jahr am 420 droppen wir limitierte Pieces, die den Moment feiern. Nicht als Party — als Ritual.",
      "Bewusst. Gemeinsam. Für Menschen, die verstehen, worum es geht.",
      "Wenn das Drop weg ist, ist es weg. Kein Restbestand. Kein Reprint.",
    ],
    badge: "Limited",
    wcTag: "ritual",
    photo: "/photos/lb3.jpg",
    accentColor: "#B8A040",
  },
  {
    slug: "crank-work-tattoo",
    name: "Crank Work Tattoo",
    tagline: "Ink meets fabric.",
    teaser:
      "Artist Collab mit echten Tattoo-Künstlern. Subkultur trifft Streetwear.",
    story: [
      "Eine Kollaboration mit echten Tattoo-Artists. Jedes Design erzählt eine Geschichte — von der Nadel auf den Stoff.",
      "Subkultur trifft Streetwear. Handgemacht in Konzept und Ausdruck, maschinengenau in Qualität.",
      "Krank Work Tattoo ist kein Merch. Es ist ein Kunstprojekt zum Tragen.",
    ],
    badge: "Collab",
    wcTag: "crank-work",
    photo: "/photos/crank-work-1.jpg",
    accentColor: "#2A2A2A",
    lookbookPhotos: [
      "/photos/crank-work-1.jpg",
      "/photos/crank-work-2.jpg",
      "/photos/crank-work-3.jpg",
      "/photos/crank-work-4.jpg",
    ],
  },
  {
    slug: "community",
    name: "Community Collection",
    tagline: "Von euch. Für euch.",
    teaser:
      "Designs von unserer Creator-Community über Droplane. Mode demokratisch gedacht.",
    story: [
      "Designs von unserer Community, produziert über Droplane. Jeder Creator verdient mit.",
      "Mode, wie sie sein sollte — demokratisch, transparent, fair.",
      "Die Community Collection wächst mit euch. Heute dein Design, morgen dein Drop.",
    ],
    badge: "Droplane",
    wcTag: null,
    externalUrl: "https://droplane.eu/blazed-outfitters/",
    photo: "/photos/lb1.jpg",
    accentColor: "#4A6B52",
  },
  {
    slug: "just-blazed",
    name: "JUST BLAZED.",
    tagline: "No explanation needed.",
    teaser:
      "Eine Kollektion für Menschen, die ihren eigenen Weg gehen — klare Pieces, ruhige Haltung und Statements ohne Rechtfertigung.",
    story: [
      "JUST BLAZED. ist kein Kostüm und keine Erklärung. Die Kollektion nimmt Cannabis-Kultur aus dem Klischee und übersetzt sie in tragbare Streetwear mit Haltung.",
      "Vom cleanen JB.-Brustlogo bis zum markanten Backprint: Jedes Piece funktioniert im Alltag, bleibt aber dort hängen, wo es zählt. Nicht laut um jeden Preis — sondern klar, wenn du gesehen werden willst.",
      "Die ersten Pieces verbinden Oversized-Silhouetten, reduzierte Farben und wiedererkennbare Details. Für alle, die nicht fragen müssen, ob sie dazugehören.",
    ],
    badge: "Newest",
    wcTag: "just-blazed",
    photo: "https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/f720a0db-feac-4dc6-a815-222f018a6540/JB_collage.jpg",
    accentColor: "#2D7A3A",
    subCategories: ["Hoodies", "Crewnecks", "Essentials"],
    lookbookPhotos: [
      "https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/f720a0db-feac-4dc6-a815-222f018a6540/JB_Front_mit_Model.jpg",
      "https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/f720a0db-feac-4dc6-a815-222f018a6540/JB_Back_mit_Model.jpg",
      "https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/36d11c03-d4dd-445f-af17-824f194e62a0/Just_Blazed_Green_Front.jpg",
      "https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/1f44d7f5-070f-4282-b14f-614d76503ec4/Marine_blue_Zip_hoodie_mit_Mode.jpg",
    ],
  },
  {
    slug: "jasis-drama",
    name: "JASIS.DRAMA",
    tagline: "Designs by Jasis.drama",
    teaser:
      "Eine Kollaboration mit der Künstlerin Jasis.drama. Mode als Identitätsstatement.",
    story: [
      "Jasmin ist nicht einfach ein Name. Jasis.drama ist eine Entscheidung — ein Selbstverständnis, das aus Jahren des Experimentierens mit Farbe, Form und Haltung entstanden ist.",
      "Als Frankfurterin versteht sie, was es bedeutet, in einer Stadt zu leben, die alles auf einmal ist: rau und elegant, underground und obendrauf. Diese Energie fließt in jedes ihrer Designs.",
      "Die Kollaboration mit Blazed Outfitters war keine Geschäftsentscheidung. Es war eine Überzeugung: dass Kleidung keine Erklärung braucht, wenn sie eine eigene Sprache spricht.",
    ],
    badge: "Collab",
    wcTag: "jasis-drama",
    photo: "/photos/jasis-drama-2.jpg",
    accentColor: "#C4956A",
  },
];

export function getCollection(slug: string): Collection | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}
