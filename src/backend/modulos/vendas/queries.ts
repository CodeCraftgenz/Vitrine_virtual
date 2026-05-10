import { and, desc, eq, gte, lte, sql } from 'drizzle-orm'
import { db } from '@backend/lib/banco/cliente'
import { demonstracoes, malas } from '@schema/malas'
import { pecas } from '@schema/pecas'
import { categorias } from '@schema/categorias'
import { marcas } from '@schema/marcas'
import { clientes } from '@schema/clientes'

export interface FiltrosVendas {
  inicio?: string // ISO date
  fim?: string
  clienteId?: string
  marcaId?: string
  categoriaId?: string
}

function dataParaDate(s?: string): Date | null {
  if (!s) return null
  const d = new Date(s)
  return isNaN(d.getTime()) ? null : d
}

/**
 * Lista todas as vendas individuais (uma linha por peça vendida).
 * Vendas = demonstrações com resultado='vendida'.
 */
export async function listarVendas(filtros: FiltrosVendas = {}) {
  const where = [eq(demonstracoes.resultado, 'vendida')]

  const inicio = dataParaDate(filtros.inicio)
  const fim = dataParaDate(filtros.fim)
  if (inicio) where.push(gte(demonstracoes.registradoEm, inicio))
  if (fim) {
    // inclui o dia inteiro
    const fimDia = new Date(fim)
    fimDia.setHours(23, 59, 59, 999)
    where.push(lte(demonstracoes.registradoEm, fimDia))
  }
  if (filtros.clienteId) where.push(eq(malas.clienteId, filtros.clienteId))
  if (filtros.marcaId) where.push(eq(pecas.marcaId, filtros.marcaId))
  if (filtros.categoriaId) where.push(eq(pecas.categoriaId, filtros.categoriaId))

  return db
    .select({
      id: demonstracoes.id,
      registradoEm: demonstracoes.registradoEm,
      observacao: demonstracoes.observacao,
      malaId: malas.id,
      malaTitulo: malas.titulo,
      clienteId: clientes.id,
      clienteNome: clientes.nome,
      pecaId: pecas.id,
      pecaNome: pecas.nome,
      pecaSlug: pecas.slug,
      pecaTamanho: pecas.tamanho,
      pecaCor: pecas.cor,
      categoriaNome: categorias.nome,
      marcaNome: marcas.nome,
    })
    .from(demonstracoes)
    .innerJoin(malas, eq(demonstracoes.malaId, malas.id))
    .innerJoin(clientes, eq(malas.clienteId, clientes.id))
    .innerJoin(pecas, eq(demonstracoes.pecaId, pecas.id))
    .leftJoin(categorias, eq(pecas.categoriaId, categorias.id))
    .leftJoin(marcas, eq(pecas.marcaId, marcas.id))
    .where(and(...where))
    .orderBy(desc(demonstracoes.registradoEm))
}

export type VendaListagem = Awaited<ReturnType<typeof listarVendas>>[number]

export async function topClientes(limite = 5) {
  return db
    .select({
      clienteId: clientes.id,
      clienteNome: clientes.nome,
      total: sql<number>`COUNT(*)`,
    })
    .from(demonstracoes)
    .innerJoin(malas, eq(demonstracoes.malaId, malas.id))
    .innerJoin(clientes, eq(malas.clienteId, clientes.id))
    .where(eq(demonstracoes.resultado, 'vendida'))
    .groupBy(clientes.id, clientes.nome)
    .orderBy(desc(sql`COUNT(*)`))
    .limit(limite)
}

export async function topPecasVendidas(limite = 5) {
  return db
    .select({
      pecaId: pecas.id,
      pecaNome: pecas.nome,
      pecaSlug: pecas.slug,
      marcaNome: marcas.nome,
      total: sql<number>`COUNT(*)`,
    })
    .from(demonstracoes)
    .innerJoin(pecas, eq(demonstracoes.pecaId, pecas.id))
    .leftJoin(marcas, eq(pecas.marcaId, marcas.id))
    .where(eq(demonstracoes.resultado, 'vendida'))
    .groupBy(pecas.id, pecas.nome, pecas.slug, marcas.nome)
    .orderBy(desc(sql`COUNT(*)`))
    .limit(limite)
}

export async function topPecasRecusadas(limite = 5) {
  return db
    .select({
      pecaId: pecas.id,
      pecaNome: pecas.nome,
      pecaSlug: pecas.slug,
      marcaNome: marcas.nome,
      total: sql<number>`COUNT(*)`,
    })
    .from(demonstracoes)
    .innerJoin(pecas, eq(demonstracoes.pecaId, pecas.id))
    .leftJoin(marcas, eq(pecas.marcaId, marcas.id))
    .where(eq(demonstracoes.resultado, 'recusada'))
    .groupBy(pecas.id, pecas.nome, pecas.slug, marcas.nome)
    .orderBy(desc(sql`COUNT(*)`))
    .limit(limite)
}

export async function topCategoriasVendidas(limite = 5) {
  return db
    .select({
      categoriaNome: categorias.nome,
      total: sql<number>`COUNT(*)`,
    })
    .from(demonstracoes)
    .innerJoin(pecas, eq(demonstracoes.pecaId, pecas.id))
    .innerJoin(categorias, eq(pecas.categoriaId, categorias.id))
    .where(eq(demonstracoes.resultado, 'vendida'))
    .groupBy(categorias.nome)
    .orderBy(desc(sql`COUNT(*)`))
    .limit(limite)
}

export async function vendasPorMes(meses = 6) {
  const inicio = new Date()
  inicio.setMonth(inicio.getMonth() - meses + 1)
  inicio.setDate(1)
  inicio.setHours(0, 0, 0, 0)

  const linhas = await db
    .select({
      mes: sql<string>`DATE_FORMAT(${demonstracoes.registradoEm}, '%Y-%m')`,
      total: sql<number>`COUNT(*)`,
    })
    .from(demonstracoes)
    .where(
      and(
        eq(demonstracoes.resultado, 'vendida'),
        gte(demonstracoes.registradoEm, inicio),
      ),
    )
    .groupBy(sql`DATE_FORMAT(${demonstracoes.registradoEm}, '%Y-%m')`)
    .orderBy(sql`DATE_FORMAT(${demonstracoes.registradoEm}, '%Y-%m')`)

  // Preenche meses sem vendas com 0
  const result: { mes: string; total: number }[] = []
  for (let i = meses - 1; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    const chave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const linha = linhas.find((l) => l.mes === chave)
    result.push({ mes: chave, total: Number(linha?.total ?? 0) })
  }
  return result
}

/**
 * Taxa de conversão: peças vendidas / total de itens em malas concluídas.
 * Indica quão assertiva está a seleção de peças por visita.
 */
export async function taxaConversao() {
  const [vendas] = await db
    .select({ total: sql<number>`COUNT(*)` })
    .from(demonstracoes)
    .innerJoin(malas, eq(demonstracoes.malaId, malas.id))
    .where(
      and(
        eq(demonstracoes.resultado, 'vendida'),
        eq(malas.status, 'concluida'),
      ),
    )

  const [demonstradas] = await db
    .select({ total: sql<number>`COUNT(*)` })
    .from(demonstracoes)
    .innerJoin(malas, eq(demonstracoes.malaId, malas.id))
    .where(eq(malas.status, 'concluida'))

  const totalVendas = Number(vendas?.total ?? 0)
  const totalDemos = Number(demonstradas?.total ?? 0)
  const taxa = totalDemos === 0 ? 0 : (totalVendas / totalDemos) * 100

  return {
    totalVendas,
    totalDemos,
    taxa: Math.round(taxa * 10) / 10, // 1 casa decimal
  }
}

export async function totaisGerais() {
  const inicio = new Date()
  inicio.setDate(1)
  inicio.setHours(0, 0, 0, 0)

  const [mes] = await db
    .select({ total: sql<number>`COUNT(*)` })
    .from(demonstracoes)
    .where(
      and(
        eq(demonstracoes.resultado, 'vendida'),
        gte(demonstracoes.registradoEm, inicio),
      ),
    )

  const [tudo] = await db
    .select({ total: sql<number>`COUNT(*)` })
    .from(demonstracoes)
    .where(eq(demonstracoes.resultado, 'vendida'))

  const [interesseFuturo] = await db
    .select({ total: sql<number>`COUNT(*)` })
    .from(demonstracoes)
    .where(eq(demonstracoes.resultado, 'interesse_futuro'))

  return {
    vendasMes: Number(mes?.total ?? 0),
    vendasTotais: Number(tudo?.total ?? 0),
    interesseFuturo: Number(interesseFuturo?.total ?? 0),
  }
}
