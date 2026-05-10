import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ShoppingBag, Sparkles, TrendingUp } from 'lucide-react'
import {
  listarVendas,
  totaisGerais,
  taxaConversao,
} from '@backend/modulos/vendas/queries'
import { listarClientes } from '@backend/modulos/clientes/queries'
import { listarMarcas } from '@backend/modulos/marcas/queries'
import { listarCategorias } from '@backend/modulos/categorias/queries'
import {
  Cartao,
  CabecalhoCartao,
  ConteudoCartao,
  DescricaoCartao,
} from '@/frontend/compartilhado/ui/cartao'
import { Cracha } from '@/frontend/compartilhado/ui/cracha'
import { FiltrosVendas } from '@/frontend/admin/vendas/FiltrosVendas'
import { BotaoExportarCsv } from '@/frontend/admin/vendas/BotaoExportarCsv'
import { formatarData } from '@/lib/utils'

export const metadata: Metadata = { title: 'Vendas' }
export const dynamic = 'force-dynamic'

interface Props {
  searchParams: {
    inicio?: string
    fim?: string
    clienteId?: string
    marcaId?: string
    categoriaId?: string
  }
}

export default async function PaginaVendas({ searchParams }: Props) {
  const [vendas, totais, conversao, clientes, marcas, categorias] =
    await Promise.all([
      listarVendas(searchParams),
      totaisGerais(),
      taxaConversao(),
      listarClientes(),
      listarMarcas(),
      listarCategorias(),
    ])

  const temFiltros = Object.keys(searchParams).length > 0

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          Operacional
        </p>
        <h1 className="mt-1 font-display text-3xl">Vendas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tudo que foi vendido nas visitas. Use os filtros para gerar
          recortes — exporte em CSV para sua planilha.
        </p>
      </div>

      {/* Cards de resumo (sempre totais gerais) */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <CardResumo
          rotulo="Vendas no mês"
          valor={totais.vendasMes}
          icone={<ShoppingBag className="h-4 w-4" />}
          delta="peças vendidas"
        />
        <CardResumo
          rotulo="Vendas totais"
          valor={totais.vendasTotais}
          icone={<ShoppingBag className="h-4 w-4" />}
          delta="todo o histórico"
        />
        <CardResumo
          rotulo="Taxa de conversão"
          valor={`${conversao.taxa}%`}
          icone={<TrendingUp className="h-4 w-4" />}
          delta={`${conversao.totalVendas} de ${conversao.totalDemos} apresentadas`}
        />
        <CardResumo
          rotulo="Interesse futuro"
          valor={totais.interesseFuturo}
          icone={<Sparkles className="h-4 w-4" />}
          delta="oportunidades em aberto"
        />
      </div>

      <FiltrosVendas
        clientes={clientes.map((c) => ({ id: c.id, nome: c.nome }))}
        marcas={marcas.map((m) => ({ id: m.id, nome: m.nome }))}
        categorias={categorias.map((c) => ({ id: c.id, nome: c.nome }))}
      />

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {vendas.length === 0
            ? temFiltros
              ? 'Nenhuma venda nos filtros'
              : 'Nenhuma venda registrada ainda'
            : `${vendas.length} ${vendas.length === 1 ? 'venda' : 'vendas'} no recorte`}
        </p>
        {vendas.length > 0 && <BotaoExportarCsv />}
      </div>

      {vendas.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/30 p-12 text-center">
          <p className="font-display text-lg">
            {temFiltros ? 'Nenhuma venda nos filtros' : 'Sem vendas ainda'}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {temFiltros
              ? 'Tente outro recorte ou limpe os filtros.'
              : 'As vendas aparecem aqui automaticamente conforme você marca peças como "Vendida" durante as visitas.'}
          </p>
          {!temFiltros && (
            <Link
              href="/admin/malas"
              className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
            >
              Ver malas <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/30 text-xs uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="py-3 pl-4 text-left">Data</th>
                  <th className="py-3 px-4 text-left">Cliente</th>
                  <th className="py-3 px-4 text-left">Peça</th>
                  <th className="py-3 px-4 text-left">Marca</th>
                  <th className="py-3 px-4 text-left">Categoria</th>
                  <th className="py-3 px-4 text-left">Tam.</th>
                  <th className="py-3 pr-4 text-left">Cor</th>
                </tr>
              </thead>
              <tbody>
                {vendas.map((v) => (
                  <tr
                    key={v.id}
                    className="border-b border-border/60 last:border-b-0 hover:bg-muted/20"
                  >
                    <td className="py-2.5 pl-4 text-xs text-muted-foreground">
                      {formatarData(v.registradoEm)}
                    </td>
                    <td className="py-2.5 px-4">
                      <Link
                        href={`/admin/clientes/${v.clienteId}`}
                        className="font-medium text-foreground hover:text-primary"
                      >
                        {v.clienteNome}
                      </Link>
                    </td>
                    <td className="py-2.5 px-4">
                      <Link
                        href={`/peca/${v.pecaSlug}`}
                        target="_blank"
                        className="text-foreground hover:text-primary"
                      >
                        {v.pecaNome}
                      </Link>
                      {v.observacao && (
                        <p className="text-xs italic text-muted-foreground">
                          &ldquo;{v.observacao}&rdquo;
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-muted-foreground">
                      {v.marcaNome ?? '—'}
                    </td>
                    <td className="py-2.5 px-4">
                      {v.categoriaNome ? (
                        <Cracha variante="suave">{v.categoriaNome}</Cracha>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-muted-foreground">
                      {v.pecaTamanho}
                    </td>
                    <td className="py-2.5 pr-4 text-muted-foreground">
                      {v.pecaCor ?? '—'}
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

function CardResumo({
  rotulo,
  valor,
  icone,
  delta,
}: {
  rotulo: string
  valor: string | number
  icone: React.ReactNode
  delta: string
}) {
  return (
    <Cartao>
      <CabecalhoCartao className="flex-row items-center justify-between space-y-0">
        <DescricaoCartao>{rotulo}</DescricaoCartao>
        <span className="text-muted-foreground">{icone}</span>
      </CabecalhoCartao>
      <ConteudoCartao>
        <p className="font-display text-3xl">{valor}</p>
        <p className="mt-1 text-xs text-muted-foreground">{delta}</p>
      </ConteudoCartao>
    </Cartao>
  )
}
