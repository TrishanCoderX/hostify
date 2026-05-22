import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  title: {
    default: 'HOSTIFY — Restaurant-Quality Home Hosting',
    template: '%s | HOSTIFY',
  },
  description:
    'AI-powered luxury home entertaining. Host spontaneous gatherings with restaurant-quality meals, smart ambiance, and effortless workflows. Powered by Gemini AI.',
  keywords: ['luxury hosting', 'AI cooking', 'home entertaining', 'gourmet meals', 'hosting assistant', 'ai chef', 'dinner party planner'],
  authors: [{ name: 'HOSTIFY' }],
  creator: 'HOSTIFY',
  metadataBase: new URL(APP_URL),
  openGraph: {
    type: 'website',
    url: APP_URL,
    title: 'HOSTIFY — AI-Powered Luxury Home Hosting',
    description: 'Host like a Michelin chef. AI plans your menu, workflow, ambiance, and plating — in seconds.',
    siteName: 'HOSTIFY',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'HOSTIFY — AI Luxury Hosting' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HOSTIFY — AI-Powered Luxury Home Hosting',
    description: 'Host like a Michelin chef. AI plans your menu, workflow, ambiance, and plating — in seconds.',
    images: ['/og-image.png'],
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'HOSTIFY',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#2D5016',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[#FAFAF8] text-[#1C1917] antialiased">
        {children}
        <Toaster
          theme="light"
          toastOptions={{
            style: {
              background: '#FFFFFF',
              border: '1px solid #E8E5DF',
              color: '#1C1917',
            },
          }}
        />
      </body>
    </html>
  );
}
