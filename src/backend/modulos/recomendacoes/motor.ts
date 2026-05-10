/**
 * Motor de recomendação baseado em regras (sem IA).
 * Score 0-100 por peça, derivado das preferências da cliente + histórico.
 */

import type { PreferenciaCliente } from '@schema/clientes'
import type { ResultadoDemo } from '@schema/malas'

export interface PecaParaRecomendar {
  id: string
  nome: string
  cor: string | null
  tamanho: string
  categoriaNome: string | null
  marcaNome: string | null
}

export interface HistoricoPeca {
  pecaId: string
  resultado: ResultadoDemo
}

export interface ResultadoRecomendacao {
  score: number
  motivos: string[]
  alertas: string[]
}

const csvToSet = (csv: string | null | undefined): Set<string> => {
  if (!csv) return new Set()
  return new Set(
    csv
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  )
}

const matchInsensivel = (texto: string | null, termos: Set<string>): string[] => {
  if (!texto) return []
  const t = texto.toLowerCase()
  const matches: string[] = []
  termos.forEach((termo) => {
    if (t.includes(termo)) matches.push(termo)
  })
  return matches
}

export function calcularScorePeca(
  peca: PecaParaRecomendar,
  prefs: PreferenciaCliente | null,
  historico: HistoricoPeca[],
): ResultadoRecomendacao {
  const motivos: string[] = []
  const alertas: string[] = []
  let score = 50 // base

  // === Histórico ===
  const dessaPeca = historico.filter((h) => h.pecaId === peca.id)
  const recusou = dessaPeca.some((h) => h.resultado === 'recusada')
  const interesseFuturo = dessaPeca.some(
    (h) => h.resultado === 'interesse_futuro',
  )
  const jaComprou = dessaPeca.some((h) => h.resultado === 'vendida')
  const jaViu = dessaPeca.some((h) =>
    ['demonstrada', 'aprovada', 'devolvida'].includes(h.resultado),
  )

  if (jaComprou) {
    score = 0
    alertas.push('Cliente já comprou esta peça')
    return { score, motivos, alertas }
  }
  if (recusou) {
    score -= 30
    alertas.push('Cliente recusou esta peça antes')
  }
  if (interesseFuturo) {
    score += 30
    motivos.push('Cliente demonstrou interesse futuro')
  }
  if (jaViu && !interesseFuturo) {
    score -= 10
    alertas.push('Cliente já viu esta peça')
  }

  if (!prefs) {
    return {
      score: Math.max(0, Math.min(100, score)),
      motivos,
      alertas,
    }
  }

  // === Cores ===
  const coresPreferidas = csvToSet(prefs.coresPreferidas)
  const coresRejeitadas = csvToSet(prefs.coresRejeitadas)

  if (peca.cor) {
    const corLower = peca.cor.toLowerCase()
    const matchPreferida = Array.from(coresPreferidas).find((c) =>
      corLower.includes(c) || c.includes(corLower),
    )
    if (matchPreferida) {
      score += 20
      motivos.push(`Cor preferida (${peca.cor})`)
    }
    const matchRejeitada = Array.from(coresRejeitadas).find((c) =>
      corLower.includes(c) || c.includes(corLower),
    )
    if (matchRejeitada) {
      score -= 50
      alertas.push(`Cor rejeitada (${peca.cor})`)
    }
  }

  // === Tamanho ===
  // Compara peça contra qualquer um dos tamanhos da cliente (cima/baixo)
  const tamanhos = [prefs.tamanhoSuperior, prefs.tamanhoInferior]
    .filter(Boolean)
    .map((t) => t!.toLowerCase())
  if (tamanhos.includes(peca.tamanho.toLowerCase())) {
    score += 15
    motivos.push(`Tamanho ${peca.tamanho}`)
  }

  // === Marcas favoritas ===
  if (peca.marcaNome) {
    const marcasFav = csvToSet(prefs.marcasFavoritas)
    const marcaLower = peca.marcaNome.toLowerCase()
    const matchMarca = Array.from(marcasFav).find((m) =>
      marcaLower.includes(m) || m.includes(marcaLower),
    )
    if (matchMarca) {
      score += 15
      motivos.push(`Marca favorita (${peca.marcaNome})`)
    }
  }

  // === Estilos (matching textual contra nome + categoria) ===
  const estilos = csvToSet(prefs.estilos)
  if (estilos.size > 0) {
    const matches = [
      ...matchInsensivel(peca.nome, estilos),
      ...matchInsensivel(peca.categoriaNome, estilos),
    ]
    const unicos = Array.from(new Set(matches))
    if (unicos.length > 0) {
      score += unicos.length * 8
      motivos.push(`Estilo: ${unicos.join(', ')}`)
    }
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    motivos,
    alertas,
  }
}
