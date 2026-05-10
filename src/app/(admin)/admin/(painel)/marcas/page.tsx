import type { Metadata } from 'next'
import { listarMarcas } from '@backend/modulos/marcas/queries'
import { GerenciadorMarcas } from '@/frontend/admin/marcas/GerenciadorMarcas'

export const metadata: Metadata = { title: 'Marcas' }

export default async function PaginaMarcas() {
  const marcas = await listarMarcas()

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          Catálogo
        </p>
        <h1 className="mt-1 font-display text-3xl">Marcas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Marcas das peças que você trabalha. Aparecem como filtro na vitrine.
        </p>
      </div>

      <GerenciadorMarcas marcas={marcas} />
    </div>
  )
}
