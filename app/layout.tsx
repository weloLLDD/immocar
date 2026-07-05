import './globals.css';
import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/lib/auth/auth-context';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ImmoCan - Immobilier intelligent au Canada',
  description: "Plateforme immobiliere intelligente propulsee par l'IA pour le marche canadien. Trouvez votre bien immobilier ideal parmi des milliers d'annonces.",
  keywords: ['immobilier', 'Canada', 'maison', 'condo', 'appartement', 'achat', 'location', 'Montreal', 'Toronto', 'Vancouver', 'IA'],
  authors: [{ name: 'ImmoCan' }],
  openGraph: {
    type: 'website',
    locale: 'fr_CA',
    url: 'https://immocan.ca',
    siteName: 'ImmoCan',
    title: 'ImmoCan - Immobilier intelligent au Canada',
    description: "Plateforme immobiliere intelligente propulsee par l'IA pour le marche canadien.",
    images: [
      {
        url: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1200',
        width: 1200,
        height: 630,
        alt: 'ImmoCan - Immobilier intelligent',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ImmoCan - Immobilier intelligent au Canada',
    description: "Plateforme immobiliere intelligente propulsee par l'IA pour le marche canadien.",
    images: ['https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1200'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${inter.variable} ${playfair.variable}`}>
      <body className={`${inter.className} antialiased`}>
        <AuthProvider>
          {children}
        </AuthProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
