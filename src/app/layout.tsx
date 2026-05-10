import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3010'

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: 'VitrineCraft — Vitrine de Moda com Atendimento Personalizado',
    template: '%s | VitrineCraft',
  },
  description:
    'Vitrine digital para atendimento de moda domiciliar. Veja peças disponíveis e fale direto com a consultora.',
  keywords: [
    'moda',
    'vitrine',
    'atendimento domiciliar',
    'personal shopper',
    'consultora de moda',
    'roupas',
  ],
  authors: [{ name: 'VitrineCraft' }],
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: baseUrl,
    siteName: 'VitrineCraft',
    title: 'VitrineCraft — Vitrine de Moda',
    description:
      'Vitrine digital para atendimento de moda domiciliar personalizado.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VitrineCraft — Vitrine de Moda',
    description: 'Atendimento de moda personalizado, peças cuidadosamente selecionadas.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAFAF7' },
    { media: '(prefers-color-scheme: dark)', color: '#1F1B16' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${inter.variable} ${playfair.variable} font-sans`}>
        {children}
      </body>
    </html>
  )
}
