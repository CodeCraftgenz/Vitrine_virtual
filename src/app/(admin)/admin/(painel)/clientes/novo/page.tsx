import type { Metadata } from 'next'
import { FormularioCliente } from '@/frontend/admin/clientes/FormularioCliente'

export const metadata: Metadata = { title: 'Nova cliente' }

export default function PaginaNovaCliente() {
  return <FormularioCliente modo="novo" />
}
