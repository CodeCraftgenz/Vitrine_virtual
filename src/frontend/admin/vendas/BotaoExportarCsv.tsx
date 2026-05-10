'use client'

import { useTransition } from 'react'
import { useSearchParams } from 'next/navigation'
import { Download } from 'lucide-react'
import { Botao } from '@/frontend/compartilhado/ui/botao'
import { gerarCsvVendas } from '@backend/modulos/vendas/actions'

export function BotaoExportarCsv() {
  const params = useSearchParams()
  const [pendente, startTransition] = useTransition()

  function exportar() {
    const filtros = {
      inicio: params.get('inicio') ?? undefined,
      fim: params.get('fim') ?? undefined,
      clienteId: params.get('clienteId') ?? undefined,
      marcaId: params.get('marcaId') ?? undefined,
      categoriaId: params.get('categoriaId') ?? undefined,
    }
    startTransition(async () => {
      try {
        const { nome, conteudoBase64, total } = await gerarCsvVendas(filtros)
        if (total === 0) {
          alert('Nada para exportar nos filtros atuais.')
          return
        }
        const link = document.createElement('a')
        link.href = `data:text/csv;charset=utf-8;base64,${conteudoBase64}`
        link.download = nome
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Erro ao exportar')
      }
    })
  }

  return (
    <Botao
      type="button"
      variante="contorno"
      tamanho="sm"
      onClick={exportar}
      disabled={pendente}
    >
      <Download className="h-4 w-4" />
      {pendente ? 'Gerando...' : 'Exportar CSV'}
    </Botao>
  )
}
