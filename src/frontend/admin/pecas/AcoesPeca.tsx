'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { Pencil, Star, StarOff, Trash2 } from 'lucide-react'
import { alternarDestaque, deletarPeca } from '@backend/modulos/pecas/actions'

export function AcoesPeca({
  id,
  emDestaque,
  nome,
}: {
  id: string
  emDestaque: boolean
  nome: string
}) {
  const [pendente, startTransition] = useTransition()

  return (
    <div className="flex items-center justify-end gap-1">
      <button
        onClick={() =>
          startTransition(() => alternarDestaque(id, !emDestaque))
        }
        disabled={pendente}
        className="rounded-md p-1.5 text-muted-foreground transition hover:bg-muted hover:text-accent disabled:opacity-50"
        title={emDestaque ? 'Remover destaque' : 'Marcar como destaque'}
      >
        {emDestaque ? (
          <Star className="h-4 w-4 fill-accent text-accent" />
        ) : (
          <StarOff className="h-4 w-4" />
        )}
      </button>
      <Link
        href={`/admin/pecas/${id}/editar`}
        className="rounded-md p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
        title="Editar"
      >
        <Pencil className="h-4 w-4" />
      </Link>
      <button
        onClick={() => {
          if (
            confirm(`Remover a peça "${nome}"? Pode ser desfeito apenas no banco.`)
          ) {
            startTransition(() => deletarPeca(id))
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
