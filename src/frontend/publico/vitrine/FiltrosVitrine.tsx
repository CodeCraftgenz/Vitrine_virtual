'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'

interface OpcaoFiltro {
  slug: string
  nome: string
}

interface PropsFiltrosVitrine {
  categorias: OpcaoFiltro[]
  marcas: OpcaoFiltro[]
  tamanhos: string[]
}

export function FiltrosVitrine({
  categorias,
  marcas,
  tamanhos,
}: PropsFiltrosVitrine) {
  const router = useRouter()
  const params = useSearchParams()

  const setFiltro = (chave: string, valor: string | null) => {
    const next = new URLSearchParams(params.toString())
    if (valor === null || next.get(chave) === valor) {
      next.delete(chave)
    } else {
      next.set(chave, valor)
    }
    router.push(`/vitrine${next.toString() ? `?${next}` : ''}`, { scroll: false })
  }

  const ativo = {
    categoria: params.get('categoria'),
    marca: params.get('marca'),
    tamanho: params.get('tamanho'),
  }

  const temFiltros = Boolean(ativo.categoria || ativo.marca || ativo.tamanho)

  return (
    <aside className="space-y-6 rounded-lg border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base">Filtros</h2>
        {temFiltros && (
          <button
            type="button"
            onClick={() => router.push('/vitrine', { scroll: false })}
            className="text-xs text-muted-foreground underline-offset-2 hover:underline"
          >
            Limpar
          </button>
        )}
      </div>

      {categorias.length > 0 && (
        <GrupoFiltro
          titulo="Categoria"
          opcoes={categorias.map((c) => ({ valor: c.slug, rotulo: c.nome }))}
          valorAtivo={ativo.categoria}
          onSelect={(v) => setFiltro('categoria', v)}
        />
      )}
      {marcas.length > 0 && (
        <GrupoFiltro
          titulo="Marca"
          opcoes={marcas.map((m) => ({ valor: m.slug, rotulo: m.nome }))}
          valorAtivo={ativo.marca}
          onSelect={(v) => setFiltro('marca', v)}
        />
      )}
      {tamanhos.length > 0 && (
        <GrupoFiltro
          titulo="Tamanho"
          opcoes={tamanhos.map((t) => ({ valor: t, rotulo: t }))}
          valorAtivo={ativo.tamanho}
          onSelect={(v) => setFiltro('tamanho', v)}
          layout="grid"
        />
      )}
    </aside>
  )
}

function GrupoFiltro({
  titulo,
  opcoes,
  valorAtivo,
  onSelect,
  layout = 'lista',
}: {
  titulo: string
  opcoes: { valor: string; rotulo: string }[]
  valorAtivo: string | null
  onSelect: (valor: string) => void
  layout?: 'lista' | 'grid'
}) {
  return (
    <div>
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">
        {titulo}
      </p>
      <div
        className={cn(
          layout === 'grid'
            ? 'grid grid-cols-4 gap-1.5'
            : 'flex flex-col gap-1',
        )}
      >
        {opcoes.map((opcao) => {
          const ativo = valorAtivo === opcao.valor
          return (
            <button
              key={opcao.valor}
              type="button"
              onClick={() => onSelect(opcao.valor)}
              className={cn(
                'rounded-md border px-2.5 py-1.5 text-xs transition',
                layout === 'lista' && 'text-left',
                ativo
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground',
              )}
            >
              {opcao.rotulo}
            </button>
          )
        })}
      </div>
    </div>
  )
}
