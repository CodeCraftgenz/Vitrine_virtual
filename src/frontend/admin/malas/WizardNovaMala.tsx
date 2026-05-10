'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check, Search, Sparkles, X } from 'lucide-react'
import { criarMala } from '@backend/modulos/malas/actions'
import { buscarSugestoesParaCliente } from '@backend/modulos/recomendacoes/actions'
import type { PecaSugerida } from '@backend/modulos/recomendacoes/queries'
import { Botao } from '@/frontend/compartilhado/ui/botao'
import { Entrada } from '@/frontend/compartilhado/ui/entrada'
import { Rotulo } from '@/frontend/compartilhado/ui/rotulo'
import { Cracha } from '@/frontend/compartilhado/ui/cracha'
import { cn } from '@/lib/utils'
import type { ClienteListagem } from '@backend/modulos/clientes/queries'
import type { PecaVitrine } from '@backend/modulos/pecas/queries'

type Passo = 'cliente' | 'pecas' | 'confirmar'

interface PropsWizard {
  clientes: ClienteListagem[]
  pecasDisponiveis: PecaVitrine[]
}

export function WizardNovaMala({ clientes, pecasDisponiveis }: PropsWizard) {
  const [passo, setPasso] = useState<Passo>('cliente')
  const [clienteId, setClienteId] = useState<string | null>(null)
  const [pecaIds, setPecaIds] = useState<string[]>([])
  const [titulo, setTitulo] = useState('')
  const [dataPrevista, setDataPrevista] = useState('')
  const [observacoes, setObservacoes] = useState('')
  const [buscaCliente, setBuscaCliente] = useState('')
  const [buscaPecas, setBuscaPecas] = useState('')
  const [sugeridas, setSugeridas] = useState<PecaSugerida[]>([])
  const [carregandoSugestoes, setCarregandoSugestoes] = useState(false)
  const [pendente, startTransition] = useTransition()
  const [erro, setErro] = useState<string | null>(null)

  const cliente = clientes.find((c) => c.id === clienteId)
  const pecasSelecionadas = pecasDisponiveis.filter((p) =>
    pecaIds.includes(p.id),
  )

  const clientesFiltrados = buscaCliente
    ? clientes.filter((c) =>
        c.nome.toLowerCase().includes(buscaCliente.toLowerCase()) ||
        c.telefone.includes(buscaCliente),
      )
    : clientes

  const pecasFiltradas = buscaPecas
    ? pecasDisponiveis.filter((p) => {
        const t = buscaPecas.toLowerCase()
        return (
          p.nome.toLowerCase().includes(t) ||
          p.marcaNome?.toLowerCase().includes(t) ||
          p.categoriaNome?.toLowerCase().includes(t) ||
          p.cor?.toLowerCase().includes(t)
        )
      })
    : pecasDisponiveis

  function togglePeca(id: string) {
    setPecaIds((atual) =>
      atual.includes(id) ? atual.filter((p) => p !== id) : [...atual, id],
    )
  }

  function avancar() {
    setErro(null)
    if (passo === 'cliente') {
      if (!clienteId) {
        setErro('Selecione uma cliente')
        return
      }
      // Busca recomendações ao entrar no passo de peças
      setCarregandoSugestoes(true)
      buscarSugestoesParaCliente(clienteId)
        .then((s) => setSugeridas(s))
        .catch(() => setSugeridas([]))
        .finally(() => setCarregandoSugestoes(false))
      setPasso('pecas')
    } else if (passo === 'pecas') {
      if (pecaIds.length === 0) {
        setErro('Selecione ao menos uma peça')
        return
      }
      setPasso('confirmar')
    }
  }

  function voltar() {
    setErro(null)
    if (passo === 'pecas') setPasso('cliente')
    else if (passo === 'confirmar') setPasso('pecas')
  }

  function criar() {
    if (!clienteId || pecaIds.length === 0) return
    setErro(null)
    const fd = new FormData()
    fd.set('clienteId', clienteId)
    fd.set('titulo', titulo)
    fd.set('dataPrevista', dataPrevista)
    fd.set('observacoes', observacoes)
    pecaIds.forEach((id) => fd.append('pecaIds', id))

    startTransition(async () => {
      try {
        await criarMala(fd)
      } catch (err) {
        if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) {
          throw err
        }
        setErro(err instanceof Error ? err.message : 'Erro ao criar mala')
      }
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/malas"
          className="mb-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> voltar para malas
        </Link>
        <h1 className="font-display text-3xl">Nova mala</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monte a seleção de peças que vai levar para uma cliente
        </p>
      </div>

      {/* Progresso */}
      <div className="flex items-center gap-2">
        <PassoIndicador numero={1} ativo={passo === 'cliente'} feito={!!clienteId} rotulo="Cliente" />
        <span className="h-px flex-1 bg-border" />
        <PassoIndicador
          numero={2}
          ativo={passo === 'pecas'}
          feito={pecaIds.length > 0 && passo !== 'pecas'}
          rotulo="Peças"
        />
        <span className="h-px flex-1 bg-border" />
        <PassoIndicador numero={3} ativo={passo === 'confirmar'} feito={false} rotulo="Confirmar" />
      </div>

      {erro && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {erro}
        </div>
      )}

      {/* Passo 1 — Cliente */}
      {passo === 'cliente' && (
        <div className="rounded-lg border border-border bg-card p-5 shadow-soft">
          {clientes.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-display text-lg">Nenhuma cliente cadastrada</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Cadastre uma cliente antes de montar uma mala.
              </p>
              <Link
                href="/admin/clientes/novo"
                className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
              >
                Cadastrar cliente
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Entrada
                  placeholder="Buscar por nome ou telefone"
                  value={buscaCliente}
                  onChange={(e) => setBuscaCliente(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {clientesFiltrados.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setClienteId(c.id)}
                    className={cn(
                      'flex flex-col items-start gap-1 rounded-md border p-3 text-left transition',
                      clienteId === c.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border bg-background hover:border-primary/40',
                    )}
                  >
                    <p className="font-medium">{c.nome}</p>
                    <p className="text-xs text-muted-foreground">{c.telefone}</p>
                    {c.tamanhoSuperior && (
                      <Cracha variante="suave">Tam {c.tamanhoSuperior}</Cracha>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Passo 2 — Peças */}
      {passo === 'pecas' && (
        <div className="space-y-4">
          {/* Sugeridas pelo motor de afinidade */}
          {(carregandoSugestoes || sugeridas.length > 0) && (
            <div className="rounded-lg border border-accent/30 bg-accent/5 p-5">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent" />
                <p className="font-display text-sm">
                  Sugeridas para {cliente?.nome.split(' ')[0] ?? 'a cliente'}
                </p>
                {!carregandoSugestoes && (
                  <Cracha variante="accent">{sugeridas.length}</Cracha>
                )}
              </div>
              {carregandoSugestoes ? (
                <p className="text-sm text-muted-foreground">Calculando afinidade...</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                  {sugeridas.map((p) => {
                    const sel = pecaIds.includes(p.id)
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => togglePeca(p.id)}
                        className={cn(
                          'group relative flex flex-col overflow-hidden rounded-md border bg-card text-left transition',
                          sel
                            ? 'border-primary ring-2 ring-primary/30'
                            : 'border-accent/40 hover:border-primary/40',
                        )}
                      >
                        <div className="relative aspect-[3/4] bg-muted">
                          {p.foto ? (
                            <Image
                              src={p.foto}
                              alt=""
                              fill
                              sizes="200px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="grid h-full place-items-center text-xs text-muted-foreground">
                              sem foto
                            </div>
                          )}
                          <div className="absolute left-2 top-2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-accent-foreground">
                            {p.score}% afinidade
                          </div>
                          {sel && (
                            <div className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                              <Check className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                        <div className="space-y-1 p-2.5">
                          <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
                            {p.marcaNome}
                          </p>
                          <p className="line-clamp-1 text-sm font-medium">
                            {p.nome}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Tam {p.tamanho}
                            {p.cor ? ` · ${p.cor}` : ''}
                          </p>
                          {p.motivos.length > 0 && (
                            <p className="line-clamp-2 text-[10px] text-success">
                              {p.motivos[0]}
                            </p>
                          )}
                          {p.alertas.length > 0 && (
                            <p className="line-clamp-1 text-[10px] text-destructive">
                              ⚠ {p.alertas[0]}
                            </p>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          <div className="rounded-lg border border-border bg-card p-5 shadow-soft">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm">
                <span className="font-medium">{pecaIds.length}</span>{' '}
                <span className="text-muted-foreground">
                  {pecaIds.length === 1 ? 'peça selecionada' : 'peças selecionadas'} ·{' '}
                  {pecasDisponiveis.length} disponíveis
                </span>
              </p>
              <div className="relative max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Entrada
                  placeholder="Buscar peças"
                  value={buscaPecas}
                  onChange={(e) => setBuscaPecas(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {pecasDisponiveis.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-display text-lg">Nenhuma peça disponível</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Cadastre peças com status &ldquo;Disponível&rdquo; antes de montar uma mala.
                </p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {pecasFiltradas.map((p) => {
                  const sel = pecaIds.includes(p.id)
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePeca(p.id)}
                      className={cn(
                        'group relative flex flex-col overflow-hidden rounded-md border text-left transition',
                        sel
                          ? 'border-primary ring-2 ring-primary/30'
                          : 'border-border hover:border-primary/40',
                      )}
                    >
                      <div className="relative aspect-[3/4] bg-muted">
                        {p.foto ? (
                          <Image
                            src={p.foto}
                            alt=""
                            fill
                            sizes="200px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="grid h-full place-items-center text-xs text-muted-foreground">
                            sem foto
                          </div>
                        )}
                        {sel && (
                          <div className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-primary text-primary-foreground shadow">
                            <Check className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-0.5 p-2.5">
                        <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
                          {p.marcaNome}
                        </p>
                        <p className="line-clamp-1 text-sm font-medium">
                          {p.nome}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Tam {p.tamanho}
                          {p.cor ? ` · ${p.cor}` : ''}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Passo 3 — Confirmar */}
      {passo === 'confirmar' && cliente && (
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-5 shadow-soft">
            <h3 className="mb-4 font-display text-xl">Resumo</h3>
            <dl className="space-y-2 text-sm">
              <Linha rotulo="Cliente" valor={cliente.nome} />
              <Linha rotulo="Telefone" valor={cliente.telefone} />
              <Linha rotulo="Peças" valor={`${pecaIds.length} item(ns)`} />
            </dl>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Rotulo htmlFor="titulo">Título da mala</Rotulo>
                <Entrada
                  id="titulo"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder={`Visita ${cliente.nome.split(' ')[0]}`}
                />
              </div>
              <div className="space-y-1.5">
                <Rotulo htmlFor="dataPrevista">Data prevista</Rotulo>
                <Entrada
                  id="dataPrevista"
                  type="date"
                  value={dataPrevista}
                  onChange={(e) => setDataPrevista(e.target.value)}
                />
              </div>
            </div>
            <div className="mt-3 space-y-1.5">
              <Rotulo htmlFor="observacoes">Observações</Rotulo>
              <textarea
                id="observacoes"
                rows={3}
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Notas internas para preparar a visita"
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 shadow-soft">
            <p className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">
              Peças desta mala
            </p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {pecasSelecionadas.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-md border border-border bg-background p-2"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                    {p.foto && (
                      <Image src={p.foto} alt="" fill sizes="48px" className="object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.nome}</p>
                    <p className="text-[11px] text-muted-foreground">
                      Tam {p.tamanho}
                      {p.cor ? ` · ${p.cor}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePeca(p.id)}
                    className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    aria-label="Remover"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Navegação */}
      <div className="flex justify-between gap-3">
        <Botao
          type="button"
          variante="contorno"
          onClick={voltar}
          disabled={passo === 'cliente' || pendente}
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Botao>

        {passo !== 'confirmar' ? (
          <Botao type="button" onClick={avancar} disabled={pendente}>
            Próximo <ArrowRight className="h-4 w-4" />
          </Botao>
        ) : (
          <Botao type="button" onClick={criar} disabled={pendente}>
            {pendente ? 'Criando...' : 'Criar mala'}
          </Botao>
        )}
      </div>
    </div>
  )
}

function PassoIndicador({
  numero,
  ativo,
  feito,
  rotulo,
}: {
  numero: number
  ativo: boolean
  feito: boolean
  rotulo: string
}) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={cn(
          'grid h-7 w-7 place-items-center rounded-full text-xs font-medium transition',
          ativo
            ? 'bg-primary text-primary-foreground'
            : feito
            ? 'bg-success text-success-foreground'
            : 'bg-muted text-muted-foreground',
        )}
      >
        {feito && !ativo ? <Check className="h-3.5 w-3.5" /> : numero}
      </span>
      <span
        className={cn(
          'text-xs uppercase tracking-widest transition',
          ativo ? 'text-foreground' : 'text-muted-foreground',
        )}
      >
        {rotulo}
      </span>
    </div>
  )
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border/60 pb-2 last:border-b-0 last:pb-0">
      <dt className="text-muted-foreground">{rotulo}</dt>
      <dd className="font-medium text-foreground">{valor}</dd>
    </div>
  )
}
