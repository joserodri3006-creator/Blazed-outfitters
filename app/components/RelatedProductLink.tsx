'use client';

import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';

export default function RelatedProductLink({
  href,
  fromSlug,
  toSlug,
  children,
  className,
}: {
  href: string;
  fromSlug: string;
  toSlug: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() => trackEvent('cross_sell_click', { from_slug: fromSlug, to_slug: toSlug })}
    >
      {children}
    </Link>
  );
}
