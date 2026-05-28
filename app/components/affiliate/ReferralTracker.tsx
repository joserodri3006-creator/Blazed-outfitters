'use client';

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function ReferralTracker() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (!ref) return;
    const qs = new URLSearchParams({
      ref,
      landing: `${pathname}?${searchParams.toString()}`,
    });
    const campaign = searchParams.get("campaign");
    if (campaign) qs.set("campaign", campaign);
    fetch(`/api/affiliate/track?${qs}`, { cache: "no-store" }).catch(() => undefined);
  }, [pathname, searchParams]);

  return null;
}
