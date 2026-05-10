import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Award,
  HeartCrack,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react'
import {
  topClientes,
  topPecasVendidas,
  topPecasRecusadas,
  topCategoriasVendidas,
  vendasPorMes,
  taxaConversao,
} from '@backend/modulos/vendas/queries'
import {
  Cartao,
  CabecalhoCartao,
  ConteudoCartao,
  DescricaoCartao,
  TituloCartao,
} from '@/frontend/compartilhado/ui/cartao'
import { Cracha } from '@/frontend/compartilhado/ui/cracha'
import { GraficoVendasMes } from '@/frontend/admin/relatorios/GraficoVendasMes'

export const metadata: Metadata = { title: 'Relatórios' }
export const dynamic = 'force-dynamic'

export default async function PaginaRelatorios() {
  const [
    clientesTop,
    pecasTop,
    pecasRecusadas,
    categoriasTop,
    porMes,
    conversao,
  ] = await Promise.all([
    topClientes(5),
    topPecasVendidas(5),
    topPecasRecusadas(5),
    topCategoriasVendidas(5),
    vendasPorMes(6),
    taxaConversao(),
  ])

  const totalNoPeriodo = porMes.reduce((s, m) => s + m.total, 0)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          Insights
        </p>
        <h1 className="mt-1 font-display text-3xl">Relatórios</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Comportamento de consumo das suas clientes — use para selecionar peças
          melhor e fechar mais vendas.
        </p>
      </div>

      {/* Linha principal: Conversão + gráfico de vendas */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Cartao>
          <CabecalhoCartao>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-success" />
              <TituloCartao>Taxa de conversão</TituloCartao>
            </div>
            <DescricaoCartao>
              Vendas / total apresentado em visitas concluídas
            </DescricaoCartao>
          </CabecalhoCartao>
          <ConteudoCartao>
            <p className="font-display text-5xl text-success">
              {conversao.taxa}%
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {conversao.totalVendas} vendidas de {conversao.totalDemos}{' '}
              apresentadas
            </p>
            {conversao.totalDemos === 0 && (
              <p className="mt-3 text-xs text-muted-foreground">
                Conclua visitas para gerar dados de conversão.
              </p>
            )}
          </ConteudoCartao>
        </Cartao>

        <Cartao className="lg:col-span-2">
          <CabecalhoCartao>
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-primary" />
              <TituloCartao>Vendas — últimos 6 meses</TituloCartao>
            </div>
            <DescricaoCartao>
              {totalNoPeriodo} {totalNoPeriodo === 1 ? 'peça' : 'peças'} vendidas no período
            </DescricaoCartao>
          </CabecalhoCartao>
          <ConteudoCartao>
            <GraficoVendasMes dados={porMes} />
          </ConteudoCartao>
        </Cartao>
      </div>

      {/* Segunda linha: 2 cards lado a lado */}
      <div className="grid gap-4 lg:grid-cols-2">
        <CardRanking
          icone={<Users className="h-4 w-4 text-primary" />}
          titulo="Clientes que mais compram"
          descricao="Top 5 por volume"
          itens={clientesTop.map((c) => ({
            id: c.clienteId,
            principal: c.clienteNome,
            secundario: null,
            valor: Number(c.total),
            href: `/admin/clientes/${c.clienteId}`,
          }))}
          vazio="Nenhuma venda registrada ainda"
          unidade="venda(s)"
        />

        <CardRanking
          icone={<Sparkles className="h-4 w-4 text-accent" />}
          titulo="Categorias mais vendidas"
          descricao="Top 5"
          itens={categoriasTop.map((c, i) => ({
            id: `${i}-${c.categoriaNome}`,
            principal: c.categoriaNome,
            secundario: null,
            valor: Number(c.total),
            href: null,
          }))}
          vazio="Sem dados de categoria ainda"
          unidade="venda(s)"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <CardRanking
          icone={<Award className="h-4 w-4 text-success" />}
          titulo="Peças mais vendidas"
          descricao="Top 5"
          itens={pecasTop.map((p) => ({
            id: p.pecaId,
            principal: p.pecaNome,
            secundario: p.marcaNome,
            valor: Number(p.total),
            href: `/peca/${p.pecaSlug}`,
            externo: true,
          }))}
          vazio="Nenhuma peça vendida ainda"
          unidade="venda(s)"
        />

        <CardRanking
          icone={<HeartCrack className="h-4 w-4 text-destructive" />}
          titulo="Peças mais recusadas"
          descricao="Avalie se valem reposição"
          itens={pecasRecusadas.map((p) => ({
            id: p.pecaId,
            principal: p.pecaNome,
            secundario: p.marcaNome,
            valor: Number(p.total),
            href: `/peca/${p.pecaSlug}`,
            externo: true,
          }))}
          vazio="Nenhuma recusa registrada ainda"
          unidade="recusa(s)"
        />
      </div>
    </div>
  )
}

interface ItemRanking {
  id: string
  principal: string
  secundario: string | null
  valor: number
  href: string | null
  externo?: boolean
}

function CardRanking({
  icone,
  titulo,
  descricao,
  itens,
  vazio,
  unidade,
}: {
  icone: React.ReactNode
  titulo: string
  descricao: string
  itens: ItemRanking[]
  vazio: string
  unidade: string
}) {
  return (
    <Cartao>
      <CabecalhoCartao>
        <div className="flex items-center gap-2">
          {icone}
          <TituloCartao>{titulo}</TituloCartao>
        </div>
        <DescricaoCartao>{descricao}</DescricaoCartao>
      </CabecalhoCartao>
      <ConteudoCartao>
        {itens.length === 0 ? (
          <div className="grid h-24 place-items-center rounded-md border border-dashed border-border bg-muted/30 text-sm text-muted-foreground">
            {vazio}
          </div>
        ) : (
          <ol className="space-y-2">
            {itens.map((item, i) => {
              const conteudo = (
                <>
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">
                      {item.principal}
                    </p>
                    {item.secundario && (
                      <p className="text-xs text-muted-foreground">
                        {item.secundario}
                      </p>
                    )}
                  </div>
                  <Cracha variante="suave">
                    {item.valor} {unidade}
                  </Cracha>
                </>
              )
              const classes =
                'flex items-center gap-3 rounded-md border border-border bg-background p-2 transition hover:border-primary/40'

              return (
                <li key={item.id}>
                  {item.href ? (
                    <Link
                      href={item.href}
                      target={item.externo ? '_blank' : undefined}
                      className={classes}
                    >
                      {conteudo}
                    </Link>
                  ) : (
                    <div className={classes}>{conteudo}</div>
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </ConteudoCartao>
    </Cartao>
  )
}
