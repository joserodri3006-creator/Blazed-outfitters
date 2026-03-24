const COLOR_MAP: Record<string, string> = {
  "french navy": "#1a2744",
  "navy":        "#1a2744",
  "schwarz":     "#1a1a1a",
  "black":       "#1a1a1a",
  "weiß":        "#f5f5f5",
  "weiss":       "#f5f5f5",
  "white":       "#f5f5f5",
  "desert dust": "#C8B89A",
  "sand":        "#C8B89A",
  "beige":       "#C8B89A",
  "bone":        "#E8E0D0",
  "carbon grey": "#555555",
  "carbon gray": "#555555",
  "grey":        "#9B9490",
  "gray":        "#9B9490",
  "grau":        "#9B9490",
  "sage green":  "#4A6B52",
  "green":       "#4A6B52",
  "grün":        "#4A6B52",
  "military green": "#4a5240",
  "olive":       "#4a5240",
  "brown":       "#7A5C3E",
  "braun":       "#7A5C3E",
  "red":         "#8B3A3A",
  "rot":         "#8B3A3A",
  "blue":        "#3A5A8B",
  "blau":        "#3A5A8B",
};

export function colorToHex(name: string): string {
  return COLOR_MAP[name.toLowerCase()] ?? "#9B9490";
}

/** Returns true if the color is light enough to need a border on light backgrounds */
export function isLightColor(name: string): boolean {
  const lightColors = new Set(["weiß", "weiss", "white", "bone", "f5f5f5", "e8e0d0"]);
  return lightColors.has(name.toLowerCase()) || colorToHex(name) === "#f5f5f5" || colorToHex(name) === "#E8E0D0";
}

import type { WooProduct } from "./woocommerce";

export function getProductColors(product: WooProduct): string[] {
  const attr = product.attributes?.find(
    (a) => a.name.toLowerCase() === "farbe" || a.name.toLowerCase() === "color"
  );
  return attr?.options ?? [];
}
