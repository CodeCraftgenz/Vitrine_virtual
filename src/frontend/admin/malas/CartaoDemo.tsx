'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import { Check, MessageSquare } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Botao } from '@/frontend/compartilhado/ui/botao'
import { registrarDemonstracao } from '@backend/modulos/malas/actions'
import { CrachaResultadoDemo } from './CrachaStatusMala'
import type { ResultadoDemo } from '../../../../banco/schema/malas'

interface PropsCartaoDemo {
  malaId: string
  malaEmCurso: boolean
  itemId: string
  pecaId: string
  pecaNome: string
  pecaTamanho: string
  pecaCor: string | null
  marcaNome: string | null
  categoriaNome: string | null
  foto: string | null
  resultadoAtual?: ResultadoDemo
  observacaoAtual?: string | null
}

const OPCOES: {
  valor: ResultadoDemo
  label: string
  cor: string
}[] = [
  { valor: 'vendida', label: '✓ Vendida', cor: 'border-success bg-success/10 text-success' },
  { valor: 'aprovada', label: 'Aprovada', cor: 'border-accent bg-accent/10 text-accent' },
  { valor: 'interesse_futuro', label: 'Interesse futuro', cor: 'border-accent/60 bg-accent/5 text-accent' },
  { valor: 'demonstrada', label: 'Apenas demonstrada', cor: 'border-border bg-muted text-muted-foreground' },
  { valor: 'recusada', label: 'Recusada', cor: 'border-destructive bg-destructive/10 text-destructive' },
  { valor: 'devolvida', label: 'Devolvida', cor: 'border-border bg-muted text-muted-foreground' },
]

export function CartaoDemo(props: PropsCartaoDemo) {
  const {
    malaId,
    malaEmCurso,
    pecaId,
    pecaNome,
    pecaTamanho,
    pecaCor,
    marcaNome,
    categoriaNome,
    foto,
    resultadoAtual,
    observacaoAtual,
  } = props

  const [resultado, setResultado] = useState<ResultadoDemo | null>(
    resultadoAtual ?? null,
  )
  const [observacao, setObservacao] = useState(observacaoAtual ?? '')
  const [editando, setEditando] = useState(false)
  const [pendente, startTransition] = useTransition()

  function salvar(forResultado: ResultadoDemo) {
    if (!malaEmCurso) return
    setResultado(forResultado)
    setEditando(false)
    const fd = new FormData()
    fd.set('pecaId', pecaId)
    fd.set('resultado', forResultado)
    fd.set('observacao', observacao)
    startTransition(() => registrarDemonstracao(malaId, fd))
  }

  function salvarObservacao() {
    if (!malaEmCurso || !resultado) return
    setEditando(false)
    const fd = new FormData()
    fd.set('pecaId', pecaId)
    fd.set('resultado', resultado)
    fd.set('observacao', observacao)
    startTransition(() => registrarDemonstracao(malaId, fd))
  }

  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border bg-card transition',
        resultado === 'vendida'
          ? 'border-success/40'
          : resultado === 'recusada'
          ? 'border-destructive/40'
          : resultado
          ? 'border-accent/40'
          : 'border-border',
      )}
    >
      <div className="flex gap-4 p-4">
        <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-muted sm:h-28 sm:w-24">
          {foto ? (
            <Image src={foto} alt="" fill sizes="100px" className="object-cover" />
          ) : (
            <div className="grid h-full place-items-center text-[10px] text-muted-foreground">
              sem foto
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            {marcaNome ?? '—'}
          </p>
          <h3 className="font-display text-base leading-tight">{pecaNome}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {[categoriaNome, `Tam ${pecaTamanho}`, pecaCor]
              .filter(Boolean)
              .join(' · ')}
          </p>

          {resultado && !editando && (
            <div className="mt-2 flex items-center gap-2">
              <CrachaResultadoDemo resultado={resultado} />
              {pendente && (
                <span className="text-[10px] text-muted-foreground">salvando...</span>
              )}
            </div>
          )}

          {observacao && resultado && !editando && (
            <p className="mt-1.5 flex items-start gap-1 text-xs text-muted-foreground">
              <MessageSquare className="mt-0.5 h-3 w-3 shrink-0" />
              <span>{observacao}</span>
            </p>
          )}
        </div>
      </div>

      {malaEmCurso && (
        <div className="border-t border-border bg-muted/20 p-3">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {OPCOES.map((op) => {
              const ativo = resultado === op.valor
              return (
                <button
                  key={op.valor}
                  type="button"
                  onClick={() => salvar(op.valor)}
                  disabled={pendente}
                  className={cn(
                    'rounded-md border px-2.5 py-2 text-xs font-medium transition disabled:opacity-50',
                    ativo
                      ? op.cor
                      : 'border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground',
                  )}
                >
                  {ativo && <Check className="mr-1 inline h-3 w-3" />}
                  {op.label}
                </button>
              )
            })}
          </div>

          {(editando || (resultado && observacao)) && (
            <div className="mt-3">
              <textarea
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                onFocus={() => setEditando(true)}
                placeholder='ex: "gostou mas pediu numero maior"'
                rows={2}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              {editando && (
                <div className="mt-1.5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setObservacao(observacaoAtual ?? '')
                      setEditando(false)
                    }}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    Cancelar
                  </button>
                  <Botao
                    type="button"
                    tamanho="sm"
                    onClick={salvarObservacao}
                    disabled={pendente || !resultado}
                  >
                    Salvar nota
                  </Botao>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!malaEmCurso && resultado && observacao && (
        <div className="border-t border-border bg-muted/20 px-4 py-2 text-xs text-muted-foreground">
          {observacao}
        </div>
      )}
    </div>
  )
}
