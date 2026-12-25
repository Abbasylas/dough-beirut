import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Dough Beirut, sourdough bakery in Hamra and Adma (design concept)',
  description: 'Menu, prices, opening hours and preorders for Dough Beirut in Hamra and Adma. Design concept.',
  // Keep this until the bakery approves the site and it goes live.
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#799c4a', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/fraunces-soft.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/figtree.woff2" as="font" type="font/woff2" crossOrigin="" />
        {/* Marks that scripts run, so scroll effects never hide anything without them. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
