import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { listarCategorias } from '@backend/modulos/categorias/queries'
import { listarMarcas } from '@backend/modulos/marcas/queries'
import { buscarPecaPorId } from '@backend/modulos/pecas/queries'
import { FormularioPeca } from '@/frontend/admin/pecas/FormularioPeca'

export const metadata: Metadata = { title: 'Editar peça' }

interface Props {
  params: { id: string }
}

export default async function PaginaEditarPeca({ params }: Props) {
  const [peca, categorias, marcas] = await Promise.all([
    buscarPecaPorId(params.id),
    listarCategorias(),
    listarMarcas(),
  ])

  if (!peca) notFound()

  return (
    <FormularioPeca
      modo="editar"
      categorias={categorias}
      marcas={marcas}
      inicial={{
        id: peca.id,
        nome: peca.nome,
        categoriaId: peca.categoriaId,
        marcaId: peca.marcaId,
        tamanho: peca.tamanho,
        cor: peca.cor,
        tecido: peca.tecido,
        colecao: peca.colecao,
        descricao: peca.descricao,
        status: peca.status,
        qtdDisponivel: peca.qtdDisponivel,
        emDestaque: peca.emDestaque,
        fotos: peca.fotos,
      }}
    />
  )
}
