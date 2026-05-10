'use client'

import { useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { X } from 'lucide-react'
import { Entrada } from '@/frontend/compartilhado/ui/entrada'
import { Rotulo } from '@/frontend/compartilhado/ui/rotulo'
import { Botao } from '@/frontend/compartilhado/ui/botao'

interface PropsFiltrosVendas {
  clientes: { id: string; nome: string }[]
  marcas: { id: string; nome: string }[]
  categorias: { id: string; nome: string }[]
}

export function FiltrosVendas({
  clientes,
  marcas,
  categorias,
}: PropsFiltrosVendas) {
  const router = useRouter()
  const params = useSearchParams()
  const [pendente, startTransition] = useTransition()

  const valorAtual = (chave: string) => params.get(chave) ?? ''

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const novo = new URLSearchParams()
    fd.forEach((valor, chave) => {
      const s = String(valor).trim()
      if (s) novo.set(chave, s)
    })
    startTransition(() =>
      router.push(`/admin/vendas${novo.toString() ? `?${novo}` : ''}`),
    )
  }

  function limpar() {
    startTransition(() => router.push('/admin/vendas'))
  }

  const temFiltros = Array.from(params.keys()).length > 0

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-lg border border-border bg-card p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-5"
    >
      <div className="space-y-1">
        <Rotulo htmlFor="inicio">Início</Rotulo>
        <Entrada
          id="inicio"
          name="inicio"
          type="date"
          defaultValue={valorAtual('inicio')}
        />
      </div>
      <div className="space-y-1">
        <Rotulo htmlFor="fim">Fim</Rotulo>
        <Entrada
          id="fim"
          name="fim"
          type="date"
          defaultValue={valorAtual('fim')}
        />
      </div>
      <div className="space-y-1">
        <Rotulo htmlFor="clienteId">Cliente</Rotulo>
        <select
          id="clienteId"
          name="clienteId"
          defaultValue={valorAtual('clienteId')}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">— todas —</option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1">
        <Rotulo htmlFor="marcaId">Marca</Rotulo>
        <select
          id="marcaId"
          name="marcaId"
          defaultValue={valorAtual('marcaId')}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">— todas —</option>
          {marcas.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nome}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1">
        <Rotulo htmlFor="categoriaId">Categoria</Rotulo>
        <select
          id="categoriaId"
          name="categoriaId"
          defaultValue={valorAtual('categoriaId')}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">— todas —</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
      </div>

      <div className="col-span-full flex items-center justify-end gap-2">
        {temFiltros && (
          <button
            type="button"
            onClick={limpar}
            disabled={pendente}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="h-3 w-3" />
            Limpar filtros
          </button>
        )}
        <Botao type="submit" tamanho="sm" disabled={pendente}>
          Aplicar filtros
        </Botao>
      </div>
    </form>
  )
}
