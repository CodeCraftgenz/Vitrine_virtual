import { and, desc, eq, isNull, sql } from 'drizzle-orm'
import { db } from '@backend/lib/banco/cliente'
import { pecas, pecaFotos } from '@schema/pecas'
import { categorias } from '@schema/categorias'
import { marcas } from '@schema/marcas'

export interface FiltrosVitrine {
  categoriaSlug?: string
  marcaSlug?: string
  tamanho?: string
  apenasDisponiveis?: boolean
}

/**
 * Lista peças para a vitrine pública (com filtros).
 * Retorna peça + categoria + marca + foto principal.
 */
export async function listarPecasVitrine(filtros: FiltrosVitrine = {}) {
  const where = [isNull(pecas.deletedAt)]
  if (filtros.tamanho) where.push(eq(pecas.tamanho, filtros.tamanho))
  if (filtros.apenasDisponiveis) where.push(eq(pecas.status, 'disponivel'))

  const linhas = await db
    .select({
      id: pecas.id,
      nome: pecas.nome,
      slug: pecas.slug,
      tamanho: pecas.tamanho,
      cor: pecas.cor,
      tecido: pecas.tecido,
      status: pecas.status,
      emDestaque: pecas.emDestaque,
      qtdDisponivel: pecas.qtdDisponivel,
      categoriaNome: categorias.nome,
      categoriaSlug: categorias.slug,
      marcaNome: marcas.nome,
      marcaSlug: marcas.slug,
    })
    .from(pecas)
    .leftJoin(categorias, eq(pecas.categoriaId, categorias.id))
    .leftJoin(marcas, eq(pecas.marcaId, marcas.id))
    .where(and(...where))
    .orderBy(desc(pecas.emDestaque), desc(pecas.criadoEm))

  // filtros pós-join (categoria/marca por slug)
  const filtradas = linhas.filter((l) => {
    if (filtros.categoriaSlug && l.categoriaSlug !== filtros.categoriaSlug)
      return false
    if (filtros.marcaSlug && l.marcaSlug !== filtros.marcaSlug) return false
    return true
  })

  // Foto principal (ordem 0) por peça
  const ids = filtradas.map((p) => p.id)
  const fotos =
    ids.length === 0
      ? []
      : await db
          .select()
          .from(pecaFotos)
          .where(sql`${pecaFotos.pecaId} IN (${sql.join(ids.map((i) => sql`${i}`), sql`, `)})`)

  const fotoPrincipal = new Map<string, string>()
  for (const f of fotos.sort((a, b) => a.ordem - b.ordem)) {
    if (!fotoPrincipal.has(f.pecaId)) fotoPrincipal.set(f.pecaId, f.url)
  }

  return filtradas.map((p) => ({
    ...p,
    foto: fotoPrincipal.get(p.id) ?? null,
  }))
}

export type PecaVitrine = Awaited<ReturnType<typeof listarPecasVitrine>>[number]

/** Detalhe completo de uma peça pública */
export async function buscarPecaPorSlug(slug: string) {
  const [linha] = await db
    .select({
      id: pecas.id,
      nome: pecas.nome,
      slug: pecas.slug,
      tamanho: pecas.tamanho,
      cor: pecas.cor,
      tecido: pecas.tecido,
      colecao: pecas.colecao,
      descricao: pecas.descricao,
      status: pecas.status,
      emDestaque: pecas.emDestaque,
      qtdDisponivel: pecas.qtdDisponivel,
      categoriaNome: categorias.nome,
      marcaNome: marcas.nome,
    })
    .from(pecas)
    .leftJoin(categorias, eq(pecas.categoriaId, categorias.id))
    .leftJoin(marcas, eq(pecas.marcaId, marcas.id))
    .where(and(eq(pecas.slug, slug), isNull(pecas.deletedAt)))
    .limit(1)

  if (!linha) return null

  const fotos = await db
    .select({ id: pecaFotos.id, url: pecaFotos.url, ordem: pecaFotos.ordem })
    .from(pecaFotos)
    .where(eq(pecaFotos.pecaId, linha.id))
    .orderBy(pecaFotos.ordem)

  return { ...linha, fotos }
}

export type PecaDetalhe = NonNullable<
  Awaited<ReturnType<typeof buscarPecaPorSlug>>
>

/** Listagem para o admin (inclui IDs e mais campos) */
export async function listarPecasAdmin() {
  const linhas = await db
    .select({
      id: pecas.id,
      nome: pecas.nome,
      slug: pecas.slug,
      tamanho: pecas.tamanho,
      cor: pecas.cor,
      status: pecas.status,
      emDestaque: pecas.emDestaque,
      qtdDisponivel: pecas.qtdDisponivel,
      atualizadoEm: pecas.atualizadoEm,
      categoriaId: pecas.categoriaId,
      categoriaNome: categorias.nome,
      marcaId: pecas.marcaId,
      marcaNome: marcas.nome,
    })
    .from(pecas)
    .leftJoin(categorias, eq(pecas.categoriaId, categorias.id))
    .leftJoin(marcas, eq(pecas.marcaId, marcas.id))
    .where(isNull(pecas.deletedAt))
    .orderBy(desc(pecas.atualizadoEm))

  const ids = linhas.map((l) => l.id)
  const fotos =
    ids.length === 0
      ? []
      : await db
          .select()
          .from(pecaFotos)
          .where(sql`${pecaFotos.pecaId} IN (${sql.join(ids.map((i) => sql`${i}`), sql`, `)})`)

  const principal = new Map<string, string>()
  for (const f of fotos.sort((a, b) => a.ordem - b.ordem)) {
    if (!principal.has(f.pecaId)) principal.set(f.pecaId, f.url)
  }

  return linhas.map((l) => ({ ...l, foto: principal.get(l.id) ?? null }))
}

export async function buscarPecaPorId(id: string) {
  const [linha] = await db
    .select()
    .from(pecas)
    .where(eq(pecas.id, id))
    .limit(1)

  if (!linha) return null

  const fotos = await db
    .select()
    .from(pecaFotos)
    .where(eq(pecaFotos.pecaId, id))
    .orderBy(pecaFotos.ordem)

  return { ...linha, fotos }
}

export async function contarPecasPorStatus() {
  const linhas = await db
    .select({
      status: pecas.status,
      total: sql<number>`COUNT(*)`,
    })
    .from(pecas)
    .where(isNull(pecas.deletedAt))
    .groupBy(pecas.status)

  return Object.fromEntries(linhas.map((l) => [l.status, Number(l.total)]))
}
