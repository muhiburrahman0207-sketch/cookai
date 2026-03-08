import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import { cn } from '@/lib/utils';
import BottomNav from '@/components/layout/BottomNav';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: "Cook AI - What's in your fridge?",
  description:
    'Take a photo of your fridge and get personalised meal recipes instantly.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn('font-sans', geist.variable)}>
      <body className="antialiased">
        {children}
        <BottomNav />
      </body>
    </html>
  );
}
