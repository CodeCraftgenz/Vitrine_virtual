import { and, asc, desc, eq, sql } from 'drizzle-orm'
import { db } from '@backend/lib/banco/cliente'
import { malas, malaItens, demonstracoes } from '@schema/malas'
import { clientes } from '@schema/clientes'
import { pecas, pecaFotos } from '@schema/pecas'
import { categorias } from '@schema/categorias'
import { marcas } from '@schema/marcas'

export async function listarMalas(filtroStatus?: string) {
  const where = filtroStatus
    ? eq(malas.status, filtroStatus as 'planejada')
    : undefined

  const linhas = await db
    .select({
      id: malas.id,
      titulo: malas.titulo,
      status: malas.status,
      dataPrevista: malas.dataPrevista,
      iniciadaEm: malas.iniciadaEm,
      concluidaEm: malas.concluidaEm,
      criadoEm: malas.criadoEm,
      clienteId: malas.clienteId,
      clienteNome: clientes.nome,
      clienteTelefone: clientes.telefone,
      clienteWhatsapp: clientes.whatsapp,
    })
    .from(malas)
    .innerJoin(clientes, eq(malas.clienteId, clientes.id))
    .where(where)
    .orderBy(desc(malas.atualizadoEm))

  // Conta itens por mala
  const ids = linhas.map((l) => l.id)
  let contagens: Record<string, number> = {}
  if (ids.length > 0) {
    const linhasContagem = await db
      .select({
        malaId: malaItens.malaId,
        total: sql<number>`COUNT(*)`,
      })
      .from(malaItens)
      .where(
        sql`${malaItens.malaId} IN (${sql.join(ids.map((i) => sql`${i}`), sql`, `)})`,
      )
      .groupBy(malaItens.malaId)
    contagens = Object.fromEntries(
      linhasContagem.map((c) => [c.malaId, Number(c.total)]),
    )
  }

  return linhas.map((l) => ({ ...l, totalItens: contagens[l.id] ?? 0 }))
}

export type MalaListagem = Awaited<ReturnType<typeof listarMalas>>[number]

export async function buscarMalaCompleta(id: string) {
  const [mala] = await db
    .select({
      id: malas.id,
      titulo: malas.titulo,
      status: malas.status,
      dataPrevista: malas.dataPrevista,
      iniciadaEm: malas.iniciadaEm,
      concluidaEm: malas.concluidaEm,
      observacoes: malas.observacoes,
      criadoEm: malas.criadoEm,
      clienteId: malas.clienteId,
      clienteNome: clientes.nome,
      clienteTelefone: clientes.telefone,
      clienteWhatsapp: clientes.whatsapp,
    })
    .from(malas)
    .innerJoin(clientes, eq(malas.clienteId, clientes.id))
    .where(eq(malas.id, id))
    .limit(1)

  if (!mala) return null

  const itens = await db
    .select({
      itemId: malaItens.id,
      ordem: malaItens.ordem,
      observacaoSelecao: malaItens.observacaoSelecao,
      pecaId: pecas.id,
      pecaNome: pecas.nome,
      pecaSlug: pecas.slug,
      pecaTamanho: pecas.tamanho,
      pecaCor: pecas.cor,
      pecaStatus: pecas.status,
      categoriaNome: categorias.nome,
      marcaNome: marcas.nome,
    })
    .from(malaItens)
    .innerJoin(pecas, eq(malaItens.pecaId, pecas.id))
    .leftJoin(categorias, eq(pecas.categoriaId, categorias.id))
    .leftJoin(marcas, eq(pecas.marcaId, marcas.id))
    .where(eq(malaItens.malaId, id))
    .orderBy(asc(malaItens.ordem))

  // Foto principal por peça
  const pecaIds = itens.map((i) => i.pecaId)
  const fotoPorPeca = new Map<string, string>()
  if (pecaIds.length > 0) {
    const fotos = await db
      .select()
      .from(pecaFotos)
      .where(
        sql`${pecaFotos.pecaId} IN (${sql.join(pecaIds.map((i) => sql`${i}`), sql`, `)})`,
      )
      .orderBy(asc(pecaFotos.ordem))
    for (const f of fotos) {
      if (!fotoPorPeca.has(f.pecaId)) fotoPorPeca.set(f.pecaId, f.url)
    }
  }

  // Demonstrações registradas
  const demos = await db
    .select()
    .from(demonstracoes)
    .where(eq(demonstracoes.malaId, id))
  const demoPorPeca = new Map(demos.map((d) => [d.pecaId, d]))

  return {
    ...mala,
    itens: itens.map((i) => ({
      ...i,
      foto: fotoPorPeca.get(i.pecaId) ?? null,
      demo: demoPorPeca.get(i.pecaId) ?? null,
    })),
  }
}

export type MalaCompleta = NonNullable<
  Awaited<ReturnType<typeof buscarMalaCompleta>>
>

/** Histórico de demonstrações de uma cliente (visão de detalhe da cliente) */
export async function listarDemonstracoesCliente(clienteId: string) {
  return db
    .select({
      demoId: demonstracoes.id,
      resultado: demonstracoes.resultado,
      observacao: demonstracoes.observacao,
      registradoEm: demonstracoes.registradoEm,
      malaId: malas.id,
      malaTitulo: malas.titulo,
      malaData: malas.dataPrevista,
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
    .innerJoin(pecas, eq(demonstracoes.pecaId, pecas.id))
    .leftJoin(categorias, eq(pecas.categoriaId, categorias.id))
    .leftJoin(marcas, eq(pecas.marcaId, marcas.id))
    .where(eq(malas.clienteId, clienteId))
    .orderBy(desc(demonstracoes.registradoEm))
}

export type DemonstracaoCliente = Awaited<
  ReturnType<typeof listarDemonstracoesCliente>
>[number]

export async function contarMalasPorStatus() {
  const linhas = await db
    .select({
      status: malas.status,
      total: sql<number>`COUNT(*)`,
    })
    .from(malas)
    .groupBy(malas.status)
  return Object.fromEntries(linhas.map((l) => [l.status, Number(l.total)]))
}

export async function listarMalasMesAtual() {
  const inicio = new Date()
  inicio.setDate(1)
  inicio.setHours(0, 0, 0, 0)

  return db
    .select({ id: malas.id })
    .from(malas)
    .where(
      and(
        eq(malas.status, 'concluida'),
        sql`${malas.concluidaEm} >= ${inicio}`,
      ),
    )
}
