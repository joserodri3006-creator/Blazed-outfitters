import { redirect } from "next/navigation";

export default async function ReferralRedirectPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const target = typeof query.to === "string" ? query.to : "/";
  const url = new URL(target, process.env.NEXT_PUBLIC_SITE_URL ?? "https://blazedoutfitters.com");
  url.searchParams.set("ref", slug);
  if (typeof query.campaign === "string") url.searchParams.set("campaign", query.campaign);
  redirect(url.pathname + url.search);
}
