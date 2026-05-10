'use server'

import { auth } from '@backend/lib/auth'
import { recomendarParaCliente } from './queries'

async function exigirAdmin() {
  const session = await auth()
  if (!session?.user) throw new Error('Não autenticado')
}

/**
 * Server Action consumida pelo wizard de nova mala.
 * Retorna sugestões priorizadas para a cliente.
 */
export async function buscarSugestoesParaCliente(clienteId: string) {
  await exigirAdmin()
  return recomendarParaCliente(clienteId, 12)
}
