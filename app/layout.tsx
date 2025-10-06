import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: 'Musée des Civilisations Noires | MCN',
    template: '%s | Musée des Civilisations Noires'
  },
  description: 'Le Musée des Civilisations Noires de Dakar célèbre l\'héritage culturel africain à travers ses collections d\'art, d\'histoire et de patrimoine.',
  keywords: ['musée', 'civilisations noires', 'Dakar', 'Sénégal', 'art africain', 'patrimoine', 'culture', 'african art', 'museum', 'heritage'],
  authors: [{ name: 'Musée des Civilisations Noires' }],
  creator: 'Musée des Civilisations Noires',
  publisher: 'Musée des Civilisations Noires',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'fr_SN',
    alternateLocale: ['en_US', 'wo_SN'],
    url: '/',
    siteName: 'Musée des Civilisations Noires',
    title: 'Musée des Civilisations Noires',
    description: 'Découvrez l\'héritage culturel africain à travers nos collections d\'art et d\'histoire',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Musée des Civilisations Noires',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Musée des Civilisations Noires',
    description: 'Découvrez l\'héritage culturel africain à travers nos collections',
    images: ['/images/twitter-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
