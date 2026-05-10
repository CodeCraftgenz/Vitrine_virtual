import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft,
  CalendarCheck,
  ClipboardList,
  MessageCircle,
  Phone,
  User,
} from 'lucide-react'
import { buscarMalaCompleta } from '@backend/modulos/malas/queries'
import {
  Cartao,
  CabecalhoCartao,
  ConteudoCartao,
  TituloCartao,
} from '@/frontend/compartilhado/ui/cartao'
import { CrachaStatusMala } from '@/frontend/admin/malas/CrachaStatusMala'
import { CartaoDemo } from '@/frontend/admin/malas/CartaoDemo'
import { AcoesMala } from '@/frontend/admin/malas/AcoesMala'
import { formatarData } from '@/lib/utils'

export const dynamic = 'force-dynamic'

interface Props {
  params: { id: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const mala = await buscarMalaCompleta(params.id)
  return {
    title: mala
      ? mala.titulo ?? `Visita — ${mala.clienteNome}`
      : 'Mala',
  }
}

export default async function PaginaDetalheMala({ params }: Props) {
  const mala = await buscarMalaCompleta(params.id)
  if (!mala) notFound()

  const wpp = (mala.clienteWhatsapp ?? mala.clienteTelefone).replace(/\D/g, '')
  const totalRegistrado = mala.itens.filter((i) => i.demo).length

  // Resumo dos resultados
  const resumo = mala.itens.reduce<Record<string, number>>((acc, it) => {
    if (it.demo) {
      acc[it.demo.resultado] = (acc[it.demo.resultado] ?? 0) + 1
    }
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/malas"
          className="mb-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> voltar para malas
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-3xl">
                {mala.titulo ?? `Visita — ${mala.clienteNome}`}
              </h1>
              <CrachaStatusMala status={mala.status} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {mala.itens.length} {mala.itens.length === 1 ? 'peça' : 'peças'}
              {mala.dataPrevista &&
                ` · prevista para ${formatarData(mala.dataPrevista)}`}
            </p>
          </div>
          <AcoesMala
            malaId={mala.id}
            status={mala.status}
            totalItens={mala.itens.length}
            totalRegistrado={totalRegistrado}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Coluna esquerda — Cliente + meta */}
        <div className="space-y-4">
          <Cartao>
            <CabecalhoCartao>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <TituloCartao>Cliente</TituloCartao>
              </div>
            </CabecalhoCartao>
            <ConteudoCartao className="space-y-3 text-sm">
              <Link
                href={`/admin/clientes/${mala.clienteId}`}
                className="block font-medium text-foreground hover:text-primary"
              >
                {mala.clienteNome}
              </Link>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-3.5 w-3.5" />
                <span>{mala.clienteTelefone}</span>
                <a
                  href={`https://wa.me/${wpp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto rounded-full p-1 transition hover:bg-success/10 hover:text-success"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                </a>
              </div>
            </ConteudoCartao>
          </Cartao>

          <Cartao>
            <CabecalhoCartao>
              <div className="flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-muted-foreground" />
                <TituloCartao>Linha do tempo</TituloCartao>
              </div>
            </CabecalhoCartao>
            <ConteudoCartao className="space-y-2.5 text-xs">
              <Linha
                rotulo="Criada em"
                valor={formatarData(mala.criadoEm)}
              />
              {mala.dataPrevista && (
                <Linha
                  rotulo="Prevista para"
                  valor={formatarData(mala.dataPrevista)}
                />
              )}
              {mala.iniciadaEm && (
                <Linha
                  rotulo="Iniciada em"
                  valor={formatarData(mala.iniciadaEm)}
                />
              )}
              {mala.concluidaEm && (
                <Linha
                  rotulo="Concluída em"
                  valor={formatarData(mala.concluidaEm)}
                />
              )}
            </ConteudoCartao>
          </Cartao>

          {mala.observacoes && (
            <Cartao>
              <CabecalhoCartao>
                <TituloCartao>Notas</TituloCartao>
              </CabecalhoCartao>
              <ConteudoCartao>
                <p className="whitespace-pre-line text-sm text-muted-foreground">
                  {mala.observacoes}
                </p>
              </ConteudoCartao>
            </Cartao>
          )}

          {mala.status === 'concluida' && (
            <Cartao>
              <CabecalhoCartao>
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-muted-foreground" />
                  <TituloCartao>Resumo da visita</TituloCartao>
                </div>
              </CabecalhoCartao>
              <ConteudoCartao className="space-y-1.5 text-sm">
                <ResumoLinha
                  label="✓ Vendidas"
                  valor={resumo.vendida ?? 0}
                  cor="text-success"
                />
                <ResumoLinha
                  label="Aprovadas"
                  valor={resumo.aprovada ?? 0}
                  cor="text-accent"
                />
                <ResumoLinha
                  label="Interesse futuro"
                  valor={resumo.interesse_futuro ?? 0}
                  cor="text-accent"
                />
                <ResumoLinha
                  label="Recusadas"
                  valor={resumo.recusada ?? 0}
                  cor="text-destructive"
                />
                <ResumoLinha
                  label="Devolvidas"
                  valor={
                    (resumo.devolvida ?? 0) + (resumo.demonstrada ?? 0)
                  }
                  cor="text-muted-foreground"
                />
              </ConteudoCartao>
            </Cartao>
          )}
        </div>

        {/* Coluna principal — peças */}
        <div className="space-y-4">
          {mala.status === 'em_curso' && (
            <div className="rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm">
              <p className="font-medium text-accent">Visita em andamento</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Toque em cada peça e marque o resultado. Tudo é salvo na hora.
              </p>
            </div>
          )}

          {mala.itens.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-muted/30 p-12 text-center">
              <p className="font-display text-lg">
                Nenhuma peça nesta mala ainda
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Edite a mala para adicionar peças.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {mala.itens.map((item) => (
                <CartaoDemo
                  key={item.itemId}
                  malaId={mala.id}
                  malaEmCurso={mala.status === 'em_curso'}
                  itemId={item.itemId}
                  pecaId={item.pecaId}
                  pecaNome={item.pecaNome}
                  pecaTamanho={item.pecaTamanho}
                  pecaCor={item.pecaCor}
                  marcaNome={item.marcaNome}
                  categoriaNome={item.categoriaNome}
                  foto={item.foto}
                  resultadoAtual={item.demo?.resultado}
                  observacaoAtual={item.demo?.observacao}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="uppercase tracking-widest text-muted-foreground">
        {rotulo}
      </span>
      <span className="font-medium text-foreground">{valor}</span>
    </div>
  )
}

function ResumoLinha({
  label,
  valor,
  cor,
}: {
  label: string
  valor: number
  cor: string
}) {
  return (
    <div className="flex items-center justify-between">
      <span className={cor}>{label}</span>
      <span className="font-display text-lg">{valor}</span>
    </div>
  )
}
