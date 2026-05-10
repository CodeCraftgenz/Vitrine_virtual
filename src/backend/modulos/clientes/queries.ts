import { and, desc, eq, isNull, like, or, sql } from 'drizzle-orm'
import { db } from '@backend/lib/banco/cliente'
import { clientes, preferenciasCliente } from '@schema/clientes'

export async function listarClientes(busca?: string) {
  const filtros = [isNull(clientes.deletedAt)]
  if (busca && busca.trim()) {
    const termo = `%${busca.trim()}%`
    filtros.push(
      or(
        like(clientes.nome, termo),
        like(clientes.telefone, termo),
        like(clientes.email, termo),
      )!,
    )
  }

  return db
    .select({
      id: clientes.id,
      nome: clientes.nome,
      telefone: clientes.telefone,
      whatsapp: clientes.whatsapp,
      cidade: clientes.cidade,
      ativa: clientes.ativa,
      atualizadoEm: clientes.atualizadoEm,
      tamanhoSuperior: preferenciasCliente.tamanhoSuperior,
      frequenciaCompra: preferenciasCliente.frequenciaCompra,
    })
    .from(clientes)
    .leftJoin(
      preferenciasCliente,
      eq(preferenciasCliente.clienteId, clientes.id),
    )
    .where(and(...filtros))
    .orderBy(desc(clientes.atualizadoEm))
}

export async function buscarClientePorId(id: string) {
  const [cliente] = await db
    .select()
    .from(clientes)
    .where(and(eq(clientes.id, id), isNull(clientes.deletedAt)))
    .limit(1)

  if (!cliente) return null

  const [preferencias] = await db
    .select()
    .from(preferenciasCliente)
    .where(eq(preferenciasCliente.clienteId, id))
    .limit(1)

  return { ...cliente, preferencias: preferencias ?? null }
}

export async function contarClientes() {
  const [{ total }] = await db
    .select({ total: sql<number>`COUNT(*)` })
    .from(clientes)
    .where(isNull(clientes.deletedAt))
  return Number(total ?? 0)
}

export type ClienteListagem = Awaited<ReturnType<typeof listarClientes>>[number]
export type ClienteCompleto = NonNullable<
  Awaited<ReturnType<typeof buscarClientePorId>>
>
