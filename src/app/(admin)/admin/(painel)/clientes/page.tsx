import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus, MessageCircle } from 'lucide-react'
import { listarClientes } from '@backend/modulos/clientes/queries'
import { Botao } from '@/frontend/compartilhado/ui/botao'
import { Cracha } from '@/frontend/compartilhado/ui/cracha'
import { BuscaClientes } from '@/frontend/admin/clientes/BuscaClientes'
import { AcoesCliente } from '@/frontend/admin/clientes/AcoesCliente'

export const metadata: Metadata = { title: 'Clientes' }
export const dynamic = 'force-dynamic'

const FREQ_LABEL: Record<string, string> = {
  semanal: 'Semanal',
  quinzenal: 'Quinzenal',
  mensal: 'Mensal',
  esporadica: 'Esporádica',
  desconhecida: '—',
}

interface Props {
  searchParams: { q?: string }
}

export default async function PaginaClientes({ searchParams }: Props) {
  const clientes = await listarClientes(searchParams.q)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            CRM
          </p>
          <h1 className="mt-1 font-display text-3xl">Clientes</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {clientes.length === 0
              ? 'Nenhuma cliente cadastrada ainda'
              : `${clientes.length} ${clientes.length === 1 ? 'cliente' : 'clientes'}`}
          </p>
        </div>
        <Link href="/admin/clientes/novo">
          <Botao>
            <Plus className="h-4 w-4" />
            Nova cliente
          </Botao>
        </Link>
      </div>

      <BuscaClientes />

      {clientes.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/30 p-12 text-center">
          <p className="font-display text-lg">
            {searchParams.q
              ? 'Nada encontrado para a busca'
              : 'Comece cadastrando sua primeira cliente'}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {searchParams.q
              ? 'Tente outro termo ou limpe a busca.'
              : 'Quanto mais detalhes você anotar, melhores serão as sugestões depois.'}
          </p>
          {!searchParams.q && (
            <Link
              href="/admin/clientes/novo"
              className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
            >
              <Plus className="h-4 w-4" /> Nova cliente
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/30 text-xs uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="py-3 pl-4 text-left">Nome</th>
                  <th className="py-3 px-4 text-left">Contato</th>
                  <th className="py-3 px-4 text-left">Cidade</th>
                  <th className="py-3 px-4 text-left">Tamanho</th>
                  <th className="py-3 px-4 text-left">Frequência</th>
                  <th className="py-3 px-4 text-left">Status</th>
                  <th className="w-[140px] py-3 pr-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-border/60 last:border-b-0 hover:bg-muted/20"
                  >
                    <td className="py-3 pl-4">
                      <Link
                        href={`/admin/clientes/${c.id}`}
                        className="font-medium text-foreground hover:text-primary"
                      >
                        {c.nome}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <span>{c.telefone}</span>
                        {(c.whatsapp || c.telefone) && (
                          <a
                            href={`https://wa.me/${(c.whatsapp ?? c.telefone).replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-full p-1 text-muted-foreground transition hover:bg-success/10 hover:text-success"
                            title="Abrir no WhatsApp"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {c.cidade ?? '—'}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {c.tamanhoSuperior ?? '—'}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {FREQ_LABEL[c.frequenciaCompra ?? 'desconhecida']}
                    </td>
                    <td className="py-3 px-4">
                      {c.ativa ? (
                        <Cracha variante="sucesso">Ativa</Cracha>
                      ) : (
                        <Cracha variante="suave">Inativa</Cracha>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <AcoesCliente id={c.id} nome={c.nome} />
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
