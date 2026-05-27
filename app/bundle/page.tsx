import type { Metadata } from 'next';
import BundleBuilder from './BundleBuilder';

export const metadata: Metadata = {
  title: 'Bundle Builder',
  description:
    'Stell dein Blazed Bundle zusammen: 2 Pieces = 10 % Rabatt · 3 Pieces = 15 % Rabatt. Wähle deine Lieblingspieces und spare direkt.',
  alternates: { canonical: 'https://blazedoutfitters.com/bundle' },
};

export default function BundlePage() {
  return (
    <main className="flex-1 bg-paper">
      <BundleBuilder />
    </main>
  );
}
