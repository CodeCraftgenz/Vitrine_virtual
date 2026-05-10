'use server'

import { auth } from '@backend/lib/auth'
import { listarVendas, type FiltrosVendas } from './queries'
import { formatarData } from '@/lib/utils'

async function exigirAdmin() {
  const session = await auth()
  if (!session?.user) throw new Error('Não autenticado')
}

function csvEscape(valor: unknown): string {
  if (valor === null || valor === undefined) return ''
  const s = String(valor)
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

/**
 * Gera CSV das vendas filtradas. Retorna o conteúdo como string base64
 * para o client baixar via anchor href.
 */
export async function gerarCsvVendas(filtros: FiltrosVendas) {
  await exigirAdmin()
  const linhas = await listarVendas(filtros)

  const cabecalho = [
    'Data',
    'Cliente',
    'Peça',
    'Marca',
    'Categoria',
    'Tamanho',
    'Cor',
    'Mala',
    'Observação',
  ]

  const corpo = linhas.map((l) =>
    [
      formatarData(l.registradoEm),
      l.clienteNome,
      l.pecaNome,
      l.marcaNome ?? '',
      l.categoriaNome ?? '',
      l.pecaTamanho,
      l.pecaCor ?? '',
      l.malaTitulo ?? l.malaId,
      l.observacao ?? '',
    ]
      .map(csvEscape)
      .join(','),
  )

  // BOM UTF-8 para Excel reconhecer acentos
  const csv = '﻿' + [cabecalho.join(','), ...corpo].join('\n')
  return {
    nome: `vendas-${new Date().toISOString().slice(0, 10)}.csv`,
    conteudoBase64: Buffer.from(csv, 'utf-8').toString('base64'),
    total: linhas.length,
  }
}
