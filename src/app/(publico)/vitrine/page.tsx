import type { Metadata } from 'next'
import { GradeVitrine } from '@/frontend/publico/vitrine/GradeVitrine'
import { FiltrosVitrine } from '@/frontend/publico/vitrine/FiltrosVitrine'
import { listarPecasVitrine } from '@backend/modulos/pecas/queries'
import { listarCategorias } from '@backend/modulos/categorias/queries'
import { listarMarcas } from '@backend/modulos/marcas/queries'

export const metadata: Metadata = {
  title: 'Vitrine',
  description:
    'Veja todas as peças disponíveis. Filtre por categoria, marca e tamanho.',
}

export const dynamic = 'force-dynamic' // sempre lê estado atual do banco

interface PropsVitrine {
  searchParams: { categoria?: string; marca?: string; tamanho?: string }
}

export default async function PaginaVitrine({ searchParams }: PropsVitrine) {
  const [pecas, categorias, marcas] = await Promise.all([
    listarPecasVitrine({
      categoriaSlug: searchParams.categoria,
      marcaSlug: searchParams.marca,
      tamanho: searchParams.tamanho,
    }),
    listarCategorias(true),
    listarMarcas(true),
  ])

  // Tamanhos coletados das peças existentes (mantém só os realmente usados)
  const tamanhos = Array.from(
    new Set((await listarPecasVitrine()).map((p) => p.tamanho)),
  ).sort()

  return (
    <div className="container py-12">
      <div className="mb-10">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          Catálogo completo
        </p>
        <h1 className="mt-2 font-display text-4xl md:text-5xl">Vitrine</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Todas as peças disponíveis no momento. Encontrou algo que gostou?
          Mande mensagem pelo WhatsApp e a consultora leva até você.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <FiltrosVitrine
          categorias={categorias.map((c) => ({ slug: c.slug, nome: c.nome }))}
          marcas={marcas.map((m) => ({ slug: m.slug, nome: m.nome }))}
          tamanhos={tamanhos}
        />
        <div>
          <p className="mb-5 text-sm text-muted-foreground">
            {pecas.length} {pecas.length === 1 ? 'peça' : 'peças'} encontradas
          </p>
          <GradeVitrine pecas={pecas} />
        </div>
      </div>
    </div>
  )
}
