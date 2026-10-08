import { createClient } from "@supabase/supabase-js";

const VENTURE = "blazed_outfitters";

export interface PublicReview {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  author_display_name: string;
  is_verified: boolean;
  response_text: string | null;
  published_at: string | null;
}

export interface ReviewSummary {
  average: number | null;
  count: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
  reviews: PublicReview[];
}

const EMPTY: ReviewSummary = {
  average: null,
  count: 0,
  distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  reviews: [],
};

/** Only published reviews with explicit customer consent are ever returned. */
export async function getPublishedReviews(): Promise<ReviewSummary> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return EMPTY;

  try {
    const client = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await client
      .from("reviews")
      .select("id,rating,title,body,author_display_name,is_verified,response_text,published_at")
      .eq("venture", VENTURE)
      .eq("status", "published")
      .eq("public_consent", true)
      .order("published_at", { ascending: false })
      .limit(100);
    if (error || !data) return EMPTY;

    const distribution: ReviewSummary["distribution"] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const review of data) {
      const rating = Number(review.rating) as 1 | 2 | 3 | 4 | 5;
      if (rating in distribution) distribution[rating] += 1;
    }
    const count = data.length;
    const average = count ? Math.round((data.reduce((s, r) => s + Number(r.rating), 0) / count) * 10) / 10 : null;
    return { average, count, distribution, reviews: data as PublicReview[] };
  } catch {
    return EMPTY;
  }
}

export interface ProductRating { average: number | null; count: number }

/** Aggregierte, veröffentlichte Bewertungen eines Produkts (nur freigegebene Bewertungen). */
export async function getProductRating(slug: string | undefined): Promise<ProductRating> {
  const empty = { average: null, count: 0 };
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_ANON_KEY;
  if (!url || !key || !slug) return empty;
  try {
    const client = createClient(url, key, { auth: { persistSession: false } });
    const { data: product } = await client.from("products").select("id").eq("venture", VENTURE).eq("slug", slug).maybeSingle();
    if (!product) return empty;
    const { data, error } = await client
      .from("review_product_ratings")
      .select("rating, reviews!inner(status,public_consent)")
      .eq("product_id", product.id)
      .eq("venture", VENTURE)
      .eq("reviews.status", "published")
      .eq("reviews.public_consent", true);
    if (error || !data?.length) return empty;
    const average = Math.round((data.reduce((s, r) => s + Number(r.rating), 0) / data.length) * 10) / 10;
    return { average, count: data.length };
  } catch {
    return empty;
  }
}
