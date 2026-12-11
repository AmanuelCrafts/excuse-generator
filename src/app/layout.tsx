import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Excuse Generator — The Believable Advantage',
  description:
    'Generate believable, dramatic, or delightfully absurd excuses tailored to your audience and delivery format.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased scroll-smooth">
      <body className="min-h-full bg-subtle-grid text-zinc-900 font-sans selection:bg-emerald-200 selection:text-zinc-950">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
