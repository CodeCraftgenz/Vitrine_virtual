'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, User, Sparkles, FileText } from 'lucide-react'
import {
  Cartao,
  CabecalhoCartao,
  ConteudoCartao,
  DescricaoCartao,
  TituloCartao,
} from '@/frontend/compartilhado/ui/cartao'
import { Botao } from '@/frontend/compartilhado/ui/botao'
import { Entrada } from '@/frontend/compartilhado/ui/entrada'
import { Rotulo } from '@/frontend/compartilhado/ui/rotulo'
import { EntradaTags } from '@/frontend/compartilhado/ui/entrada-tags'
import { cn } from '@/lib/utils'
import {
  criarCliente,
  atualizarCliente,
} from '@backend/modulos/clientes/actions'
import type { ClienteCompleto } from '@backend/modulos/clientes/queries'

type Aba = 'dados' | 'preferencias' | 'observacoes'

interface PropsFormularioCliente {
  modo: 'novo' | 'editar'
  inicial?: ClienteCompleto
}

export function FormularioCliente({ modo, inicial }: PropsFormularioCliente) {
  const router = useRouter()
  const [pendente, startTransition] = useTransition()
  const [aba, setAba] = useState<Aba>('dados')
  const [erro, setErro] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErro(null)
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      try {
        if (modo === 'novo') {
          await criarCliente(fd)
        } else if (inicial) {
          await atualizarCliente(inicial.id, fd)
        }
      } catch (err) {
        if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) {
          throw err
        }
        setErro(err instanceof Error ? err.message : 'Erro ao salvar')
      }
    })
  }

  const aniversarioISO = inicial?.aniversario
    ? typeof inicial.aniversario === 'string'
      ? inicial.aniversario
      : new Date(inicial.aniversario).toISOString().slice(0, 10)
    : ''

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/clientes"
            className="mb-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> voltar para clientes
          </Link>
          <h1 className="font-display text-3xl">
            {modo === 'novo' ? 'Nova cliente' : 'Editar cliente'}
          </h1>
          {inicial && (
            <p className="mt-1 text-sm text-muted-foreground">
              {inicial.nome}
            </p>
          )}
        </div>
      </div>

      {erro && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {erro}
        </div>
      )}

      {/* Abas */}
      <div className="flex gap-1 rounded-lg border border-border bg-card p-1 shadow-soft">
        <BotaoAba
          ativo={aba === 'dados'}
          icone={<User className="h-4 w-4" />}
          rotulo="Dados básicos"
          onClick={() => setAba('dados')}
        />
        <BotaoAba
          ativo={aba === 'preferencias'}
          icone={<Sparkles className="h-4 w-4" />}
          rotulo="Preferências"
          onClick={() => setAba('preferencias')}
        />
        <BotaoAba
          ativo={aba === 'observacoes'}
          icone={<FileText className="h-4 w-4" />}
          rotulo="Observações"
          onClick={() => setAba('observacoes')}
        />
      </div>

      {/* Conteúdo das abas (todos no DOM para que o submit envie tudo) */}
      <div className={cn(aba !== 'dados' && 'hidden')}>
        <Cartao>
          <CabecalhoCartao>
            <TituloCartao>Identificação</TituloCartao>
            <DescricaoCartao>
              Dados de contato e localização
            </DescricaoCartao>
          </CabecalhoCartao>
          <ConteudoCartao className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Rotulo htmlFor="nome">Nome *</Rotulo>
                <Entrada
                  id="nome"
                  name="nome"
                  required
                  defaultValue={inicial?.nome}
                  placeholder="Ex: Mariana Silva"
                />
              </div>
              <div className="space-y-1.5">
                <Rotulo htmlFor="telefone">Telefone *</Rotulo>
                <Entrada
                  id="telefone"
                  name="telefone"
                  required
                  defaultValue={inicial?.telefone}
                  placeholder="(11) 91234-5678"
                />
              </div>
              <div className="space-y-1.5">
                <Rotulo htmlFor="whatsapp">WhatsApp</Rotulo>
                <Entrada
                  id="whatsapp"
                  name="whatsapp"
                  defaultValue={inicial?.whatsapp ?? ''}
                  placeholder="(deixe vazio se for o mesmo)"
                />
              </div>
              <div className="space-y-1.5">
                <Rotulo htmlFor="email">E-mail</Rotulo>
                <Entrada
                  id="email"
                  name="email"
                  type="email"
                  defaultValue={inicial?.email ?? ''}
                />
              </div>
              <div className="space-y-1.5">
                <Rotulo htmlFor="aniversario">Aniversário</Rotulo>
                <Entrada
                  id="aniversario"
                  name="aniversario"
                  type="date"
                  defaultValue={aniversarioISO}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Rotulo htmlFor="endereco">Endereço</Rotulo>
              <Entrada
                id="endereco"
                name="endereco"
                defaultValue={inicial?.endereco ?? ''}
                placeholder="Rua, número, complemento"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Rotulo htmlFor="bairro">Bairro</Rotulo>
                <Entrada
                  id="bairro"
                  name="bairro"
                  defaultValue={inicial?.bairro ?? ''}
                />
              </div>
              <div className="space-y-1.5">
                <Rotulo htmlFor="cidade">Cidade</Rotulo>
                <Entrada
                  id="cidade"
                  name="cidade"
                  defaultValue={inicial?.cidade ?? ''}
                />
              </div>
              <div className="space-y-1.5">
                <Rotulo htmlFor="estado">UF</Rotulo>
                <Entrada
                  id="estado"
                  name="estado"
                  maxLength={2}
                  defaultValue={inicial?.estado ?? ''}
                  placeholder="SP"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 pt-2 text-sm">
              <input
                type="checkbox"
                name="ativa"
                defaultChecked={inicial?.ativa ?? true}
                className="h-4 w-4 rounded border-border text-primary"
              />
              Cliente ativa (aparece na listagem por padrão)
            </label>
          </ConteudoCartao>
        </Cartao>
      </div>

      <div className={cn(aba !== 'preferencias' && 'hidden')}>
        <Cartao>
          <CabecalhoCartao>
            <TituloCartao>Perfil de moda</TituloCartao>
            <DescricaoCartao>
              Use para selecionar peças certas em cada visita. Tudo opcional.
            </DescricaoCartao>
          </CabecalhoCartao>
          <ConteudoCartao className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Rotulo htmlFor="tamanhoSuperior">Tamanho (parte de cima)</Rotulo>
                <Entrada
                  id="tamanhoSuperior"
                  name="tamanhoSuperior"
                  defaultValue={inicial?.preferencias?.tamanhoSuperior ?? ''}
                  placeholder="P / M / G / 38…"
                />
              </div>
              <div className="space-y-1.5">
                <Rotulo htmlFor="tamanhoInferior">Tamanho (parte de baixo)</Rotulo>
                <Entrada
                  id="tamanhoInferior"
                  name="tamanhoInferior"
                  defaultValue={inicial?.preferencias?.tamanhoInferior ?? ''}
                  placeholder="36 / 38 / 40…"
                />
              </div>
              <div className="space-y-1.5">
                <Rotulo htmlFor="numeracaoCalcado">Numeração de calçado</Rotulo>
                <Entrada
                  id="numeracaoCalcado"
                  name="numeracaoCalcado"
                  defaultValue={inicial?.preferencias?.numeracaoCalcado ?? ''}
                  placeholder="36 / 37…"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Rotulo>Cores preferidas</Rotulo>
              <EntradaTags
                name="coresPreferidas"
                defaultValue={inicial?.preferencias?.coresPreferidas}
                placeholder="ex: preto, nude, vermelho — Enter para adicionar"
                variante="preferida"
              />
            </div>
            <div className="space-y-1.5">
              <Rotulo>Cores rejeitadas</Rotulo>
              <EntradaTags
                name="coresRejeitadas"
                defaultValue={inicial?.preferencias?.coresRejeitadas}
                placeholder="ex: amarelo, laranja"
                variante="rejeitada"
              />
            </div>
            <div className="space-y-1.5">
              <Rotulo>Estilos preferidos</Rotulo>
              <EntradaTags
                name="estilos"
                defaultValue={inicial?.preferencias?.estilos}
                placeholder="ex: casual, esportivo, romântico, festa"
              />
            </div>
            <div className="space-y-1.5">
              <Rotulo>Marcas favoritas</Rotulo>
              <EntradaTags
                name="marcasFavoritas"
                defaultValue={inicial?.preferencias?.marcasFavoritas}
                placeholder="ex: Atelier Move, Vivá Fit"
              />
            </div>

            <div className="space-y-1.5">
              <Rotulo htmlFor="frequenciaCompra">Frequência de compra</Rotulo>
              <select
                id="frequenciaCompra"
                name="frequenciaCompra"
                defaultValue={
                  inicial?.preferencias?.frequenciaCompra ?? 'desconhecida'
                }
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="desconhecida">Não sei ainda</option>
                <option value="semanal">Semanal</option>
                <option value="quinzenal">Quinzenal</option>
                <option value="mensal">Mensal</option>
                <option value="esporadica">Esporádica</option>
              </select>
            </div>
          </ConteudoCartao>
        </Cartao>
      </div>

      <div className={cn(aba !== 'observacoes' && 'hidden')}>
        <Cartao>
          <CabecalhoCartao>
            <TituloCartao>Notas livres</TituloCartao>
            <DescricaoCartao>
              Anotações que só você vê — uso interno da consultora
            </DescricaoCartao>
          </CabecalhoCartao>
          <ConteudoCartao className="space-y-4">
            <div className="space-y-1.5">
              <Rotulo htmlFor="observacoes">Observações gerais</Rotulo>
              <textarea
                id="observacoes"
                name="observacoes"
                rows={4}
                defaultValue={inicial?.observacoes ?? ''}
                placeholder="Hábitos, contexto, preferências de horário, datas importantes..."
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="space-y-1.5">
              <Rotulo htmlFor="notasComerciais">Notas comerciais</Rotulo>
              <textarea
                id="notasComerciais"
                name="notasComerciais"
                rows={4}
                defaultValue={inicial?.preferencias?.notasComerciais ?? ''}
                placeholder="Ex: prefere parcelar em 3x, paga na entrega, evita peso de etiqueta visível..."
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </ConteudoCartao>
        </Cartao>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Botao
          type="button"
          variante="contorno"
          onClick={() => router.push('/admin/clientes')}
          disabled={pendente}
        >
          Cancelar
        </Botao>
        <Botao type="submit" disabled={pendente}>
          {pendente
            ? 'Salvando...'
            : modo === 'novo'
            ? 'Criar cliente'
            : 'Salvar alterações'}
        </Botao>
      </div>
    </form>
  )
}

function BotaoAba({
  ativo,
  icone,
  rotulo,
  onClick,
}: {
  ativo: boolean
  icone: React.ReactNode
  rotulo: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex flex-1 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm transition',
        ativo
          ? 'bg-primary/10 text-primary'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
    >
      {icone}
      {rotulo}
    </button>
  )
}
