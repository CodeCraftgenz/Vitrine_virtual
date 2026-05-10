'use client'

import { useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { Entrada } from '@/frontend/compartilhado/ui/entrada'

export function BuscaClientes() {
  const router = useRouter()
  const params = useSearchParams()
  const [pendente, startTransition] = useTransition()
  const valorAtual = params.get('q') ?? ''

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const q = String(fd.get('q') ?? '').trim()
    startTransition(() => {
      router.push(q ? `/admin/clientes?q=${encodeURIComponent(q)}` : '/admin/clientes')
    })
  }

  return (
    <form onSubmit={handleSubmit} className="relative max-w-sm">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Entrada
        name="q"
        defaultValue={valorAtual}
        placeholder="Buscar por nome, telefone ou e-mail"
        className="pl-9 pr-9"
      />
      {valorAtual && (
        <button
          type="button"
          disabled={pendente}
          onClick={() => router.push('/admin/clientes')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          title="Limpar"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </form>
  )
}
