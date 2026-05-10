'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Play, CheckCircle2, XCircle } from 'lucide-react'
import { Botao } from '@/frontend/compartilhado/ui/botao'
import {
  iniciarVisita,
  concluirVisita,
  cancelarMala,
} from '@backend/modulos/malas/actions'
import type { StatusMala } from '../../../../banco/schema/malas'

export function AcoesMala({
  malaId,
  status,
  totalItens,
  totalRegistrado,
}: {
  malaId: string
  status: StatusMala
  totalItens: number
  totalRegistrado: number
}) {
  const router = useRouter()
  const [pendente, startTransition] = useTransition()

  function executar(fn: () => Promise<void>, mensagemErro: string) {
    startTransition(async () => {
      try {
        await fn()
        router.refresh()
      } catch (err) {
        alert(err instanceof Error ? err.message : mensagemErro)
      }
    })
  }

  if (status === 'planejada') {
    return (
      <div className="flex gap-2">
        <Botao
          variante="contorno"
          onClick={() =>
            confirm('Cancelar esta mala?') &&
            executar(() => cancelarMala(malaId), 'Erro ao cancelar')
          }
          disabled={pendente || totalItens === 0}
        >
          <XCircle className="h-4 w-4" />
          Cancelar
        </Botao>
        <Botao
          onClick={() =>
            executar(() => iniciarVisita(malaId), 'Erro ao iniciar')
          }
          disabled={pendente || totalItens === 0}
        >
          <Play className="h-4 w-4" />
          Iniciar visita
        </Botao>
      </div>
    )
  }

  if (status === 'em_curso') {
    const todosRegistrados = totalRegistrado === totalItens
    return (
      <div className="flex flex-col items-end gap-2">
        <Botao
          onClick={() => {
            const msg = todosRegistrados
              ? 'Concluir esta visita? O estoque será atualizado.'
              : `Ainda faltam ${totalItens - totalRegistrado} ${totalItens - totalRegistrado === 1 ? 'peça sem registro' : 'peças sem registro'}. Concluir mesmo assim? (As não registradas serão marcadas como devolvidas.)`
            if (confirm(msg)) {
              executar(() => concluirVisita(malaId), 'Erro ao concluir')
            }
          }}
          disabled={pendente}
        >
          <CheckCircle2 className="h-4 w-4" />
          Concluir visita
        </Botao>
        <p className="text-xs text-muted-foreground">
          {totalRegistrado}/{totalItens} peças registradas
        </p>
      </div>
    )
  }

  return null
}
