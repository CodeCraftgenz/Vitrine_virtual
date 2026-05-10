import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Briefcase,
  Plus,
  Shirt,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react'
import {
  Cartao,
  CabecalhoCartao,
  TituloCartao,
  ConteudoCartao,
  DescricaoCartao,
} from '@/frontend/compartilhado/ui/cartao'
import { Botao } from '@/frontend/compartilhado/ui/botao'
import { contarPecasPorStatus } from '@backend/modulos/pecas/queries'
import { contarClientes } from '@backend/modulos/clientes/queries'
import {
  contarMalasPorStatus,
  listarMalasMesAtual,
} from '@backend/modulos/malas/queries'
import {
  taxaConversao,
  totaisGerais,
} from '@backend/modulos/vendas/queries'
import { WidgetAlertas } from '@/frontend/admin/dashboard/WidgetAlertas'

export const metadata: Metadata = { title: 'Dashboard' }
export const dynamic = 'force-dynamic'

export default async function PaginaDashboard() {
  const [
    contagem,
    totalClientes,
    malasContagem,
    visitasMes,
    conversao,
    totaisVendas,
  ] = await Promise.all([
    contarPecasPorStatus(),
    contarClientes(),
    contarMalasPorStatus(),
    listarMalasMesAtual(),
    taxaConversao(),
    totaisGerais(),
  ])
  const total =
    (contagem.disponivel ?? 0) +
    (contagem.reservado ?? 0) +
    (contagem.em_demonstracao ?? 0) +
    (contagem.vendido ?? 0)

  const metricas = [
    {
      rotulo: 'Disponíveis na vitrine',
      valor: String(contagem.disponivel ?? 0),
      delta: `${total} no total`,
      icone: Shirt,
    },
    {
      rotulo: 'Clientes',
      valor: String(totalClientes),
      delta: 'no CRM',
      icone: Users,
    },
    {
      rotulo: 'Vendas no mês',
      valor: String(totaisVendas.vendasMes),
      delta: `${visitasMes.length} visitas concluídas`,
      icone: ShoppingBag,
    },
    {
      rotulo: 'Conversão',
      valor: `${conversao.taxa}%`,
      delta: `${malasContagem.em_curso ?? 0} visita(s) em curso`,
      icone: TrendingUp,
    },
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Visão geral
          </p>
          <h1 className="mt-1 font-display text-3xl">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Estado atual do catálogo e atalhos para as próximas ações.
          </p>
        </div>
        <Link href="/admin/pecas/nova">
          <Botao>
            <Plus className="h-4 w-4" />
            Nova peça
          </Botao>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metricas.map((m) => {
          const Icone = m.icone
          return (
            <Cartao key={m.rotulo}>
              <CabecalhoCartao className="flex-row items-center justify-between space-y-0">
                <DescricaoCartao>{m.rotulo}</DescricaoCartao>
                <Icone className="h-4 w-4 text-muted-foreground" />
              </CabecalhoCartao>
              <ConteudoCartao>
                <p className="font-display text-3xl">{m.valor}</p>
                <p className="mt-1 text-xs text-muted-foreground">{m.delta}</p>
              </ConteudoCartao>
            </Cartao>
          )
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Cartao>
            <CabecalhoCartao>
              <TituloCartao>Estado das peças</TituloCartao>
              <DescricaoCartao>Distribuição atual no catálogo</DescricaoCartao>
            </CabecalhoCartao>
            <ConteudoCartao>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Bloco
                  cor="bg-success/15 text-success"
                  label="Disponíveis"
                  valor={contagem.disponivel ?? 0}
                />
                <Bloco
                  cor="bg-accent/15 text-accent"
                  label="Reservadas"
                  valor={contagem.reservado ?? 0}
                />
                <Bloco
                  cor="bg-accent/15 text-accent"
                  label="Em demonstração"
                  valor={contagem.em_demonstracao ?? 0}
                />
                <Bloco
                  cor="bg-muted text-muted-foreground"
                  label="Vendidas"
                  valor={contagem.vendido ?? 0}
                />
              </div>
              <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
                Veja relatórios completos em{' '}
                <Link href="/admin/relatorios" className="text-primary hover:underline">
                  /admin/relatorios
                </Link>
              </div>
            </ConteudoCartao>
          </Cartao>

          <Cartao>
            <CabecalhoCartao>
              <TituloCartao>Atalhos</TituloCartao>
            </CabecalhoCartao>
            <ConteudoCartao className="grid gap-2 sm:grid-cols-2">
              <Atalho href="/admin/malas/nova" icone={Plus} texto="Nova mala / visita" />
              <Atalho href="/admin/clientes/novo" icone={Users} texto="Nova cliente" />
              <Atalho href="/admin/pecas/nova" icone={Shirt} texto="Nova peça" />
              <Atalho href="/vitrine" icone={Briefcase} texto="Ver vitrine pública" externo />
            </ConteudoCartao>
          </Cartao>
        </div>

        <WidgetAlertas />
      </div>

      <Cartao>
        <CabecalhoCartao>
          <TituloCartao>Próximos passos</TituloCartao>
          <DescricaoCartao>O que vem depois da F2</DescricaoCartao>
        </CabecalhoCartao>
        <ConteudoCartao>
          <ol className="space-y-3 text-sm">
            {[
              ['F6', 'Recomendações automáticas: sugerir peças por preferência da cliente + alertas (aniversário, peça parada).'],
              ['F7', 'SEO completo + polimento mobile + PWA + integração WhatsApp.'],
              ['F8', 'Deploy: Docker prod + nginx + SSL + backup automático.'],
            ].map(([f, t]) => (
              <li key={f} className="flex gap-3">
                <span className="font-display text-primary">{f}</span>
                <span className="text-muted-foreground">{t}</span>
              </li>
            ))}
          </ol>
        </ConteudoCartao>
      </Cartao>
    </div>
  )
}

function Bloco({
  cor,
  label,
  valor,
}: {
  cor: string
  label: string
  valor: number
}) {
  return (
    <div className={`rounded-md p-4 ${cor}`}>
      <p className="text-xs uppercase tracking-widest opacity-80">{label}</p>
      <p className="mt-1 font-display text-2xl">{valor}</p>
    </div>
  )
}

function Atalho({
  href,
  icone: Icone,
  texto,
  externo,
}: {
  href: string
  icone: typeof Shirt
  texto: string
  externo?: boolean
}) {
  return (
    <Link
      href={href}
      target={externo ? '_blank' : undefined}
      className="flex items-center gap-3 rounded-md border border-border bg-background px-3 py-2 text-sm transition hover:border-primary/40 hover:text-primary"
    >
      <Icone className="h-4 w-4" />
      {texto}
    </Link>
  )
}
