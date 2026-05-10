import { and, desc, eq, isNull, lte, sql } from 'drizzle-orm'
import { db } from '@backend/lib/banco/cliente'
import { clientes } from '@schema/clientes'
import { malas, demonstracoes } from '@schema/malas'
import { pecas } from '@schema/pecas'
import { marcas } from '@schema/marcas'

/**
 * Clientes com aniversário nos próximos N dias.
 * Usa MONTH+DAY para ignorar o ano (cliente faz aniversário todo ano).
 */
export async function aniversariantesProximas(diasAFrente = 30) {
  const linhas = await db
    .select({
      id: clientes.id,
      nome: clientes.nome,
      aniversario: clientes.aniversario,
      telefone: clientes.telefone,
      whatsapp: clientes.whatsapp,
    })
    .from(clientes)
    .where(
      and(
        isNull(clientes.deletedAt),
        eq(clientes.ativa, true),
        // só com aniversário preenchido
        sql`${clientes.aniversario} IS NOT NULL`,
      ),
    )

  // Calcula dias até o próximo aniversário em JS (mais simples que CASE/IF SQL)
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)

  const enriquecidas = linhas
    .map((c) => {
      if (!c.aniversario) return null
      const aniv = new Date(c.aniversario)
      const proximo = new Date(
        hoje.getFullYear(),
        aniv.getMonth(),
        aniv.getDate(),
      )
      if (proximo < hoje) {
        proximo.setFullYear(hoje.getFullYear() + 1)
      }
      const diasFalta = Math.round(
        (proximo.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24),
      )
      return { ...c, proximoAniv: proximo, diasFalta }
    })
    .filter((c): c is NonNullable<typeof c> => c !== null)
    .filter((c) => c.diasFalta <= diasAFrente)
    .sort((a, b) => a.diasFalta - b.diasFalta)

  return enriquecidas
}

/**
 * Clientes ativas que não têm visita concluída há X dias.
 */
export async function clientesParadas(dias = 60) {
  const limite = new Date()
  limite.setDate(limite.getDate() - dias)
  limite.setHours(0, 0, 0, 0)

  // Última visita concluída por cliente
  const ultimas = await db
    .select({
      clienteId: malas.clienteId,
      ultima: sql<Date>`MAX(${malas.concluidaEm})`,
    })
    .from(malas)
    .where(eq(malas.status, 'concluida'))
    .groupBy(malas.clienteId)

  const ultimaPorCliente = new Map(
    ultimas.map((u) => [u.clienteId, u.ultima ? new Date(u.ultima) : null]),
  )

  const ativas = await db
    .select({
      id: clientes.id,
      nome: clientes.nome,
      telefone: clientes.telefone,
      whatsapp: clientes.whatsapp,
      criadoEm: clientes.criadoEm,
    })
    .from(clientes)
    .where(and(isNull(clientes.deletedAt), eq(clientes.ativa, true)))

  const paradas = ativas
    .map((c) => {
      const ultima = ultimaPorCliente.get(c.id)
      const refDate = ultima ?? new Date(c.criadoEm)
      const diasParada = Math.floor(
        (Date.now() - refDate.getTime()) / (1000 * 60 * 60 * 24),
      )
      return { ...c, ultimaVisita: ultima, diasParada }
    })
    .filter((c) => c.diasParada >= dias)
    .sort((a, b) => b.diasParada - a.diasParada)

  return paradas
}

/**
 * "Interesse futuro" registrado mas sem follow-up — peça ainda disponível
 * e cliente não comprou outra peça desde então.
 */
export async function interesseFuturoPendente(limite = 10) {
  const linhas = await db
    .select({
      demoId: demonstracoes.id,
      registradoEm: demonstracoes.registradoEm,
      observacao: demonstracoes.observacao,
      clienteId: clientes.id,
      clienteNome: clientes.nome,
      clienteTelefone: clientes.telefone,
      pecaId: pecas.id,
      pecaNome: pecas.nome,
      pecaSlug: pecas.slug,
      pecaTamanho: pecas.tamanho,
      pecaCor: pecas.cor,
      pecaStatus: pecas.status,
      marcaNome: marcas.nome,
    })
    .from(demonstracoes)
    .innerJoin(malas, eq(demonstracoes.malaId, malas.id))
    .innerJoin(clientes, eq(malas.clienteId, clientes.id))
    .innerJoin(pecas, eq(demonstracoes.pecaId, pecas.id))
    .leftJoin(marcas, eq(pecas.marcaId, marcas.id))
    .where(
      and(
        eq(demonstracoes.resultado, 'interesse_futuro'),
        eq(pecas.status, 'disponivel'),
        isNull(clientes.deletedAt),
      ),
    )
    .orderBy(desc(demonstracoes.registradoEm))
    .limit(limite)

  return linhas
}

/**
 * Peças disponíveis que estão sem mover há muito tempo.
 */
export async function pecasParadas(dias = 60, limite = 10) {
  const limiteData = new Date()
  limiteData.setDate(limiteData.getDate() - dias)

  return db
    .select({
      id: pecas.id,
      nome: pecas.nome,
      slug: pecas.slug,
      tamanho: pecas.tamanho,
      cor: pecas.cor,
      criadoEm: pecas.criadoEm,
      atualizadoEm: pecas.atualizadoEm,
      marcaNome: marcas.nome,
    })
    .from(pecas)
    .leftJoin(marcas, eq(pecas.marcaId, marcas.id))
    .where(
      and(
        eq(pecas.status, 'disponivel'),
        isNull(pecas.deletedAt),
        lte(pecas.atualizadoEm, limiteData),
      ),
    )
    .orderBy(pecas.atualizadoEm)
    .limit(limite)
}

export type AniversariantesItem = Awaited<
  ReturnType<typeof aniversariantesProximas>
>[number]
export type ClientesParadasItem = Awaited<
  ReturnType<typeof clientesParadas>
>[number]
export type InteresseFuturoItem = Awaited<
  ReturnType<typeof interesseFuturoPendente>
>[number]
export type PecasParadasItem = Awaited<ReturnType<typeof pecasParadas>>[number]
