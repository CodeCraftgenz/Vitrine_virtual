import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { listarMalas } from '@backend/modulos/malas/queries'
import { Botao } from '@/frontend/compartilhado/ui/botao'
import { CrachaStatusMala } from '@/frontend/admin/malas/CrachaStatusMala'
import { AcoesMalaLista } from '@/frontend/admin/malas/AcoesMalaLista'
import { formatarData } from '@/lib/utils'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Malas' }
export const dynamic = 'force-dynamic'

const FILTROS = [
  { valor: '', label: 'Todas' },
  { valor: 'planejada', label: 'Planejadas' },
  { valor: 'em_curso', label: 'Em curso' },
  { valor: 'concluida', label: 'Concluídas' },
  { valor: 'cancelada', label: 'Canceladas' },
]

interface Props {
  searchParams: { status?: string }
}

export default async function PaginaMalas({ searchParams }: Props) {
  const filtro = searchParams.status ?? ''
  const malas = await listarMalas(filtro || undefined)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Operacional
          </p>
          <h1 className="mt-1 font-display text-3xl">Malas de demonstração</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {malas.length === 0
              ? 'Nenhuma mala ainda'
              : `${malas.length} ${malas.length === 1 ? 'mala' : 'malas'}`}
          </p>
        </div>
        <Link href="/admin/malas/nova">
          <Botao>
            <Plus className="h-4 w-4" />
            Nova mala
          </Botao>
        </Link>
      </div>

      {/* Tabs de filtro */}
      <div className="flex flex-wrap gap-2">
        {FILTROS.map((f) => (
          <Link
            key={f.valor}
            href={f.valor ? `/admin/malas?status=${f.valor}` : '/admin/malas'}
            className={cn(
              'rounded-full border px-4 py-1.5 text-xs transition',
              filtro === f.valor
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground',
            )}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {malas.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/30 p-12 text-center">
          <p className="font-display text-lg">
            {filtro ? `Nenhuma mala ${filtro}` : 'Comece criando uma mala'}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Selecione uma cliente, escolha as peças e parta para a visita.
          </p>
          <Link
            href="/admin/malas/nova"
            className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            <Plus className="h-4 w-4" /> Nova mala
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/30 text-xs uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="py-3 pl-4 text-left">Cliente / Título</th>
                  <th className="py-3 px-4 text-left">Status</th>
                  <th className="py-3 px-4 text-left">Data prevista</th>
                  <th className="py-3 px-4 text-right">Itens</th>
                  <th className="py-3 px-4 text-left">Atualizado</th>
                  <th className="w-[100px] py-3 pr-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {malas.map((m) => (
                  <tr
                    key={m.id}
                    className="border-b border-border/60 last:border-b-0 hover:bg-muted/20"
                  >
                    <td className="py-3 pl-4">
                      <Link
                        href={`/admin/malas/${m.id}`}
                        className="font-medium text-foreground hover:text-primary"
                      >
                        {m.clienteNome}
                      </Link>
                      {m.titulo && (
                        <p className="text-xs text-muted-foreground">
                          {m.titulo}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <CrachaStatusMala status={m.status} />
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {m.dataPrevista ? formatarData(m.dataPrevista) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right text-muted-foreground">
                      {m.totalItens}
                    </td>
                    <td className="py-3 px-4 text-xs text-muted-foreground">
                      {formatarData(m.criadoEm)}
                    </td>
                    <td className="py-3 pr-4">
                      <AcoesMalaLista
                        id={m.id}
                        nome={m.titulo ?? m.clienteNome}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
