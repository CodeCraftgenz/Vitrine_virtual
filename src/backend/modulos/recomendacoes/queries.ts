import { and, eq, inArray, isNull } from 'drizzle-orm'
import { db } from '@backend/lib/banco/cliente'
import { pecas, pecaFotos } from '@schema/pecas'
import { categorias } from '@schema/categorias'
import { marcas } from '@schema/marcas'
import { preferenciasCliente } from '@schema/clientes'
import { demonstracoes, malas } from '@schema/malas'
import { calcularScorePeca, type PecaParaRecomendar } from './motor'

export interface PecaSugerida {
  id: string
  nome: string
  slug: string
  tamanho: string
  cor: string | null
  categoriaNome: string | null
  marcaNome: string | null
  foto: string | null
  score: number
  motivos: string[]
  alertas: string[]
}

/**
 * Recomenda peças para uma cliente, ordenadas por score.
 * Considera só peças disponíveis. Inclui motivos da recomendação e alertas
 * (já viu, recusou antes, etc).
 */
export async function recomendarParaCliente(
  clienteId: string,
  limite = 10,
): Promise<PecaSugerida[]> {
  // Preferências
  const [prefs] = await db
    .select()
    .from(preferenciasCliente)
    .where(eq(preferenciasCliente.clienteId, clienteId))
    .limit(1)

  // Histórico (todas as demonstrações dessa cliente)
  const historico = await db
    .select({
      pecaId: demonstracoes.pecaId,
      resultado: demonstracoes.resultado,
    })
    .from(demonstracoes)
    .innerJoin(malas, eq(demonstracoes.malaId, malas.id))
    .where(eq(malas.clienteId, clienteId))

  // Peças candidatas (disponíveis)
  const candidatas = await db
    .select({
      id: pecas.id,
      nome: pecas.nome,
      slug: pecas.slug,
      tamanho: pecas.tamanho,
      cor: pecas.cor,
      categoriaNome: categorias.nome,
      marcaNome: marcas.nome,
    })
    .from(pecas)
    .leftJoin(categorias, eq(pecas.categoriaId, categorias.id))
    .leftJoin(marcas, eq(pecas.marcaId, marcas.id))
    .where(and(eq(pecas.status, 'disponivel'), isNull(pecas.deletedAt)))

  // Score
  const ranqueadas = candidatas
    .map((peca) => {
      const item: PecaParaRecomendar = {
        id: peca.id,
        nome: peca.nome,
        cor: peca.cor,
        tamanho: peca.tamanho,
        categoriaNome: peca.categoriaNome,
        marcaNome: peca.marcaNome,
      }
      const r = calcularScorePeca(item, prefs ?? null, historico)
      return { ...peca, ...r }
    })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limite)

  // Foto principal das peças escolhidas
  const ids = ranqueadas.map((p) => p.id)
  const fotoPorPeca = new Map<string, string>()
  if (ids.length > 0) {
    const fotos = await db
      .select()
      .from(pecaFotos)
      .where(inArray(pecaFotos.pecaId, ids))
    for (const f of fotos.sort((a, b) => a.ordem - b.ordem)) {
      if (!fotoPorPeca.has(f.pecaId)) fotoPorPeca.set(f.pecaId, f.url)
    }
  }

  return ranqueadas.map((p) => ({
    id: p.id,
    nome: p.nome,
    slug: p.slug,
    tamanho: p.tamanho,
    cor: p.cor,
    categoriaNome: p.categoriaNome,
    marcaNome: p.marcaNome,
    foto: fotoPorPeca.get(p.id) ?? null,
    score: p.score,
    motivos: p.motivos,
    alertas: p.alertas,
  }))
}

/** Peças que a cliente disse "interesse futuro" e ainda estão disponíveis */
export async function pecasInteresseFuturoPendente(clienteId: string) {
  const linhas = await db
    .select({
      demoId: demonstracoes.id,
      observacao: demonstracoes.observacao,
      pecaId: pecas.id,
      pecaNome: pecas.nome,
      pecaSlug: pecas.slug,
      pecaStatus: pecas.status,
      pecaTamanho: pecas.tamanho,
      pecaCor: pecas.cor,
      marcaNome: marcas.nome,
      registradoEm: demonstracoes.registradoEm,
    })
    .from(demonstracoes)
    .innerJoin(malas, eq(demonstracoes.malaId, malas.id))
    .innerJoin(pecas, eq(demonstracoes.pecaId, pecas.id))
    .leftJoin(marcas, eq(pecas.marcaId, marcas.id))
    .where(
      and(
        eq(malas.clienteId, clienteId),
        eq(demonstracoes.resultado, 'interesse_futuro'),
        eq(pecas.status, 'disponivel'),
      ),
    )

  // Verifica se a peça já não foi vendida em outra visita posterior
  // (ou seja: se cliente comprou a mesma peça depois, descarta)
  const compradas = await db
    .select({ pecaId: demonstracoes.pecaId })
    .from(demonstracoes)
    .innerJoin(malas, eq(demonstracoes.malaId, malas.id))
    .where(
      and(
        eq(malas.clienteId, clienteId),
        eq(demonstracoes.resultado, 'vendida'),
      ),
    )
  const idsCompradas = new Set(compradas.map((c) => c.pecaId))

  return linhas.filter((l) => !idsCompradas.has(l.pecaId))
}
