import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { buscarClientePorId } from '@backend/modulos/clientes/queries'
import { FormularioCliente } from '@/frontend/admin/clientes/FormularioCliente'

export const metadata: Metadata = { title: 'Editar cliente' }

interface Props {
  params: { id: string }
}

export default async function PaginaEditarCliente({ params }: Props) {
  const cliente = await buscarClientePorId(params.id)
  if (!cliente) notFound()
  return <FormularioCliente modo="editar" inicial={cliente} />
}
