import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { listarMalas } from '@backend/modulos/malas/queries'
import {
  Cartao,
  CabecalhoCartao,
  ConteudoCartao,
  TituloCartao,
  DescricaoCartao,
} from '@/frontend/compartilhado/ui/cartao'
import { formatarData } from '@/lib/utils'

export const metadata: Metadata = { title: 'Visitas' }
export const dynamic = 'force-dynamic'

export default async function PaginaVisitas() {
  const concluidas = await listarMalas('concluida')
  const emCurso = await listarMalas('em_curso')

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          Operacional
        </p>
        <h1 className="mt-1 font-display text-3xl">Visitas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Histórico das visitas realizadas e em andamento.
        </p>
      </div>

      {emCurso.length > 0 && (
        <Cartao>
          <CabecalhoCartao>
            <TituloCartao>Em andamento agora</TituloCartao>
            <DescricaoCartao>
              Visitas iniciadas, ainda sem conclusão
            </DescricaoCartao>
          </CabecalhoCartao>
          <ConteudoCartao className="space-y-2">
            {emCurso.map((m) => (
              <Link
                key={m.id}
                href={`/admin/malas/${m.id}`}
                className="flex items-center justify-between rounded-md border border-accent/30 bg-accent/5 px-4 py-3 text-sm transition hover:bg-accent/10"
              >
                <div>
                  <p className="font-medium text-foreground">
                    {m.clienteNome}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {m.totalItens} {m.totalItens === 1 ? 'peça' : 'peças'} ·
                    iniciada em{' '}
                    {m.iniciadaEm ? formatarData(m.iniciadaEm) : '—'}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </ConteudoCartao>
        </Cartao>
      )}

      <Cartao>
        <CabecalhoCartao>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-success" />
            <TituloCartao>Visitas concluídas</TituloCartao>
          </div>
          <DescricaoCartao>
            {concluidas.length === 0
              ? 'Nenhuma visita concluída ainda'
              : `${concluidas.length} ${
                  concluidas.length === 1 ? 'visita' : 'visitas'
                }`}
          </DescricaoCartao>
        </CabecalhoCartao>
        <ConteudoCartao>
          {concluidas.length === 0 ? (
            <div className="rounded-md border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
              Conclua a primeira visita para ver o histórico aqui.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/30 text-xs uppercase tracking-widest text-muted-foreground">
                  <tr>
                    <th className="py-2 pl-4 text-left">Cliente</th>
                    <th className="py-2 px-4 text-left">Concluída em</th>
                    <th className="py-2 px-4 text-right">Peças</th>
                    <th className="w-[40px] py-2 pr-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {concluidas.map((m) => (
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
                      <td className="py-3 px-4 text-muted-foreground">
                        {m.concluidaEm ? formatarData(m.concluidaEm) : '—'}
                      </td>
                      <td className="py-3 px-4 text-right text-muted-foreground">
                        {m.totalItens}
                      </td>
                      <td className="py-3 pr-4">
                        <Link
                          href={`/admin/malas/${m.id}`}
                          className="text-muted-foreground hover:text-primary"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </ConteudoCartao>
      </Cartao>
    </div>
  )
}
