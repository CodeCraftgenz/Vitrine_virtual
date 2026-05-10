import type { Metadata } from 'next'
import { listarCategorias } from '@backend/modulos/categorias/queries'
import { listarMarcas } from '@backend/modulos/marcas/queries'
import { FormularioPeca } from '@/frontend/admin/pecas/FormularioPeca'

export const metadata: Metadata = { title: 'Nova peça' }

export default async function PaginaNovaPeca() {
  const [categorias, marcas] = await Promise.all([
    listarCategorias(),
    listarMarcas(),
  ])

  return <FormularioPeca modo="nova" categorias={categorias} marcas={marcas} />
}
