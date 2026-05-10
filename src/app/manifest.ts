import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'VitrineCraft — Vitrine de Moda',
    short_name: 'VitrineCraft',
    description:
      'Vitrine digital + CRM para atendimento de moda personalizado',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FAFAF7',
    theme_color: '#B89878',
    lang: 'pt-BR',
    categories: ['shopping', 'lifestyle'],
    icons: [
      {
        src: '/icone.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      {
        src: '/icone.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
    ],
  }
}
