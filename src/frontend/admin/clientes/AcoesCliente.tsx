'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import { deletarCliente } from '@backend/modulos/clientes/actions'

export function AcoesCliente({ id, nome }: { id: string; nome: string }) {
  const [pendente, startTransition] = useTransition()

  return (
    <div className="flex items-center justify-end gap-1">
      <Link
        href={`/admin/clientes/${id}`}
        className="rounded-md p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
        title="Ver detalhes"
      >
        <Eye className="h-4 w-4" />
      </Link>
      <Link
        href={`/admin/clientes/${id}/editar`}
        className="rounded-md p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
        title="Editar"
      >
        <Pencil className="h-4 w-4" />
      </Link>
      <button
        type="button"
        onClick={() => {
          if (confirm(`Remover "${nome}"? Pode ser desfeito apenas no banco.`)) {
            startTransition(() => deletarCliente(id))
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
