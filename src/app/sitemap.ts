import type { MetadataRoute } from 'next'
import { listarPecasVitrine } from '@backend/modulos/pecas/queries'

const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3010'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const agora = new Date()

  const estaticas: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: agora, changeFrequency: 'daily', priority: 1.0 },
    {
      url: `${baseUrl}/vitrine`,
      lastModified: agora,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/sobre`,
      lastModified: agora,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/contato`,
      lastModified: agora,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ]

  // Peças individuais (todas — admin pode ver indisponíveis em sitemap se quiser)
  // Para SEO público, só as disponíveis fazem sentido aparecer
  let pecas: MetadataRoute.Sitemap = []
  try {
    const todas = await listarPecasVitrine({ apenasDisponiveis: true })
    pecas = todas.map((p) => ({
      url: `${baseUrl}/peca/${p.slug}`,
      lastModified: agora,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))
  } catch {
    // Banco indisponível em build — ignora
  }

  return [...estaticas, ...pecas]
}
