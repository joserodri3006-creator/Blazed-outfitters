export interface ProductContent {
  designStory?: string;
  materialFit?: string;
  careInstructions?: string;
  sizeGuide?: string;
  whyThisPiece?: string[];
}

export const productContent: Record<string, ProductContent> = {
  "hood-queen-t-shirt-jasis-drama-collab-blazed-outfitters": {
    designStory:
      "Ein Statement-Piece aus der Jasis.drama Kollaboration. Das Hood Queen Motiv kombiniert Street-Art-Ästhetik mit Urban Fashion und erzählt von Stärke, Identität und eigenem Weg.",
    materialFit:
      "100 % Baumwolle, 180 g/m². Regular Fit, fällt größentreu aus. Angenehm weich durch Vorwäsche.",
    careInstructions:
      "Auf links waschen bei 30 °C. Nicht im Trockner trocknen. Druck nicht direkt bügeln.",
    whyThisPiece: [
      "Limitiertes Collab-Piece mit Jasis.drama",
      "Hochwertiger Siebdruck, kein simples Print",
      "Regular Fit für alle Körpertypen",
      "Teil der ersten Creator-Kollektion von Blazed Outfitters",
    ],
  },
};
