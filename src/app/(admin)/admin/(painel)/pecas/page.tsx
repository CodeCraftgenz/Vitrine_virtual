import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Plus, Star } from 'lucide-react'
import { listarPecasAdmin } from '@backend/modulos/pecas/queries'
import { Botao } from '@/frontend/compartilhado/ui/botao'
import { CrachaStatusAdmin } from '@/frontend/admin/pecas/CrachaStatusAdmin'
import { AcoesPeca } from '@/frontend/admin/pecas/AcoesPeca'

export const metadata: Metadata = { title: 'Peças' }

export default async function PaginaPecas() {
  const pecas = await listarPecasAdmin()

  const total = pecas.length
  const disponiveis = pecas.filter((p) => p.status === 'disponivel').length
  const destaques = pecas.filter((p) => p.emDestaque).length

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Catálogo
          </p>
          <h1 className="mt-1 font-display text-3xl">Peças</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {total} {total === 1 ? 'peça cadastrada' : 'peças cadastradas'} ·{' '}
            {disponiveis} disponíveis · {destaques} em destaque
          </p>
        </div>

        <Link href="/admin/pecas/nova">
          <Botao>
            <Plus className="h-4 w-4" />
            Nova peça
          </Botao>
        </Link>
      </div>

      {total === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/30 p-12 text-center">
          <p className="font-display text-lg">Nenhuma peça ainda</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Comece cadastrando sua primeira peça.
          </p>
          <Link
            href="/admin/pecas/nova"
            className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            <Plus className="h-4 w-4" /> Nova peça
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/30 text-xs uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="w-[60px] py-3 pl-4 text-left">Foto</th>
                  <th className="py-3 px-4 text-left">Peça</th>
                  <th className="py-3 px-4 text-left">Categoria</th>
                  <th className="py-3 px-4 text-left">Marca</th>
                  <th className="py-3 px-4 text-left">Tam.</th>
                  <th className="py-3 px-4 text-left">Status</th>
                  <th className="py-3 px-4 text-right">Qtd</th>
                  <th className="w-[140px] py-3 pr-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {pecas.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-border/60 last:border-b-0 hover:bg-muted/20"
                  >
                    <td className="py-2 pl-4">
                      {p.foto ? (
                        <div className="relative h-12 w-12 overflow-hidden rounded-md border border-border bg-muted">
                          <Image
                            src={p.foto}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="grid h-12 w-12 place-items-center rounded-md border border-dashed border-border bg-muted text-[10px] text-muted-foreground">
                          sem foto
                        </div>
                      )}
                    </td>
                    <td className="py-2 px-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/pecas/${p.id}/editar`}
                          className="font-medium text-foreground hover:text-primary"
                        >
                          {p.nome}
                        </Link>
                        {p.emDestaque && (
                          <Star className="h-3 w-3 fill-accent text-accent" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        /peca/{p.slug}
                      </p>
                    </td>
                    <td className="py-2 px-4 text-muted-foreground">
                      {p.categoriaNome ?? '—'}
                    </td>
                    <td className="py-2 px-4 text-muted-foreground">
                      {p.marcaNome ?? '—'}
                    </td>
                    <td className="py-2 px-4 text-muted-foreground">
                      {p.tamanho}
                    </td>
                    <td className="py-2 px-4">
                      <CrachaStatusAdmin status={p.status} />
                    </td>
                    <td className="py-2 px-4 text-right text-muted-foreground">
                      {p.qtdDisponivel}
                    </td>
                    <td className="py-2 pr-4">
                      <AcoesPeca
                        id={p.id}
                        emDestaque={p.emDestaque}
                        nome={p.nome}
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
