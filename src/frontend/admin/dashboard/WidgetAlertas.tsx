import Link from 'next/link'
import {
  Cake,
  Heart,
  Package,
  UserMinus,
} from 'lucide-react'
import {
  Cartao,
  CabecalhoCartao,
  ConteudoCartao,
  DescricaoCartao,
  TituloCartao,
} from '@/frontend/compartilhado/ui/cartao'
import { Cracha } from '@/frontend/compartilhado/ui/cracha'
import {
  aniversariantesProximas,
  clientesParadas,
  interesseFuturoPendente,
  pecasParadas,
} from '@backend/modulos/alertas/queries'
import { formatarData } from '@/lib/utils'

export async function WidgetAlertas() {
  const [aniversariantes, paradas, interesse, pecasSemMover] =
    await Promise.all([
      aniversariantesProximas(30),
      clientesParadas(60),
      interesseFuturoPendente(5),
      pecasParadas(60, 5),
    ])

  const totalAlertas =
    aniversariantes.length +
    paradas.length +
    interesse.length +
    pecasSemMover.length

  return (
    <Cartao>
      <CabecalhoCartao>
        <div className="flex items-center justify-between">
          <TituloCartao>Alertas e ações</TituloCartao>
          {totalAlertas > 0 && (
            <Cracha variante="accent">{totalAlertas}</Cracha>
          )}
        </div>
        <DescricaoCartao>
          Oportunidades reais — acompanhe semanalmente
        </DescricaoCartao>
      </CabecalhoCartao>
      <ConteudoCartao className="space-y-5">
        {/* Interesse futuro pendente — prioritário */}
        <SecaoAlerta
          icone={<Heart className="h-4 w-4 text-accent" />}
          titulo="Interesse futuro pendente"
          subtitulo="Clientes que disseram 'depois eu pego' — peça ainda disponível"
          vazio="Nenhum interesse pendente no momento"
        >
          {interesse.map((i) => (
            <Link
              key={i.demoId}
              href={`/admin/clientes/${i.clienteId}`}
              className="flex items-center justify-between rounded-md border border-accent/30 bg-accent/5 px-3 py-2 text-sm transition hover:bg-accent/10"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground">
                  {i.clienteNome}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {i.pecaNome} · {i.marcaNome ?? ''}
                </p>
              </div>
              <span className="shrink-0 text-[10px] text-muted-foreground">
                {formatarData(i.registradoEm)}
              </span>
            </Link>
          ))}
        </SecaoAlerta>

        {/* Aniversariantes */}
        <SecaoAlerta
          icone={<Cake className="h-4 w-4 text-primary" />}
          titulo="Aniversariantes (próximos 30 dias)"
          subtitulo="Mande uma mensagem ou faça uma seleção especial"
          vazio="Nenhuma cliente aniversariando nos próximos 30 dias"
        >
          {aniversariantes.slice(0, 5).map((a) => (
            <Link
              key={a.id}
              href={`/admin/clientes/${a.id}`}
              className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm transition hover:border-primary/40"
            >
              <p className="font-medium text-foreground">{a.nome}</p>
              <span className="text-xs text-muted-foreground">
                {a.diasFalta === 0
                  ? 'hoje 🎂'
                  : a.diasFalta === 1
                  ? 'amanhã'
                  : `em ${a.diasFalta} dias`}
              </span>
            </Link>
          ))}
        </SecaoAlerta>

        {/* Clientes paradas */}
        <SecaoAlerta
          icone={<UserMinus className="h-4 w-4 text-destructive" />}
          titulo="Clientes paradas (60+ dias)"
          subtitulo="Sem visita concluída — dá uma chamadinha"
          vazio="Nenhuma cliente parada há muito tempo"
        >
          {paradas.slice(0, 5).map((c) => (
            <Link
              key={c.id}
              href={`/admin/clientes/${c.id}`}
              className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm transition hover:border-primary/40"
            >
              <p className="font-medium text-foreground">{c.nome}</p>
              <span className="text-xs text-muted-foreground">
                {c.diasParada} dias sem visita
              </span>
            </Link>
          ))}
        </SecaoAlerta>

        {/* Peças paradas */}
        <SecaoAlerta
          icone={<Package className="h-4 w-4 text-muted-foreground" />}
          titulo="Peças paradas no estoque (60+ dias)"
          subtitulo="Talvez vale levar pra alguma cliente"
          vazio="Estoque girando bem!"
        >
          {pecasSemMover.slice(0, 5).map((p) => (
            <Link
              key={p.id}
              href={`/admin/pecas/${p.id}/editar`}
              className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm transition hover:border-primary/40"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">
                  {p.nome}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {p.marcaNome ?? '—'} · Tam {p.tamanho}
                </p>
              </div>
              <span className="shrink-0 text-[10px] text-muted-foreground">
                desde {formatarData(p.atualizadoEm)}
              </span>
            </Link>
          ))}
        </SecaoAlerta>
      </ConteudoCartao>
    </Cartao>
  )
}

function SecaoAlerta({
  icone,
  titulo,
  subtitulo,
  vazio,
  children,
}: {
  icone: React.ReactNode
  titulo: string
  subtitulo: string
  vazio: string
  children: React.ReactNode
}) {
  const childrenArray = Array.isArray(children)
    ? (children as React.ReactNode[])
    : [children]
  const filhosNaoNulos = childrenArray.filter((c) => c)

  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        {icone}
        <p className="text-sm font-medium">{titulo}</p>
      </div>
      <p className="mb-2 text-xs text-muted-foreground">{subtitulo}</p>
      {filhosNaoNulos.length === 0 ? (
        <p className="rounded-md border border-dashed border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
          {vazio}
        </p>
      ) : (
        <div className="space-y-1.5">{children}</div>
      )}
    </div>
  )
}
