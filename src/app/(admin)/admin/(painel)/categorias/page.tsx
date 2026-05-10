import type { Metadata } from 'next'
import { listarCategorias } from '@backend/modulos/categorias/queries'
import { GerenciadorCategorias } from '@/frontend/admin/categorias/GerenciadorCategorias'

export const metadata: Metadata = { title: 'Categorias' }

export default async function PaginaCategorias() {
  const categorias = await listarCategorias()

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          Catálogo
        </p>
        <h1 className="mt-1 font-display text-3xl">Categorias</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Organize as peças em categorias (Tops, Leggings, Conjuntos…). Aparecem
          como filtros na vitrine pública.
        </p>
      </div>

      <GerenciadorCategorias categorias={categorias} />
    </div>
  )
}
