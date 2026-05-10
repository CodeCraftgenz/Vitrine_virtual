'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { Eye, Trash2 } from 'lucide-react'
import { deletarMala } from '@backend/modulos/malas/actions'

export function AcoesMalaLista({
  id,
  nome,
}: {
  id: string
  nome: string
}) {
  const [pendente, startTransition] = useTransition()

  return (
    <div className="flex items-center justify-end gap-1">
      <Link
        href={`/admin/malas/${id}`}
        className="rounded-md p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
        title="Abrir"
      >
        <Eye className="h-4 w-4" />
      </Link>
      <button
        type="button"
        onClick={() => {
          if (
            confirm(
              `Remover a mala "${nome}"? Não pode ser desfeito.`,
            )
          ) {
            startTransition(async () => {
              try {
                await deletarMala(id)
              } catch (err) {
                alert(err instanceof Error ? err.message : 'Erro')
              }
            })
          }
        }}
        disabled={pendente}
        className="rounded-md p-1.5 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
        title="Remover"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  )
}
