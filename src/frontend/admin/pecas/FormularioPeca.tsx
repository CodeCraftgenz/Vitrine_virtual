'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Trash2, UploadCloud } from 'lucide-react'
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
import { criarPeca, atualizarPeca, removerFotoPeca } from '@backend/modulos/pecas/actions'
import type { Categoria } from '../../../../banco/schema/categorias'
import type { Marca } from '../../../../banco/schema/marcas'

interface FotoExistente {
  id: string
  url: string
  ordem: number
}

interface PecaInicial {
  id: string
  nome: string
  categoriaId: string | null
  marcaId: string | null
  tamanho: string
  cor: string | null
  tecido: string | null
  colecao: string | null
  descricao: string | null
  status: 'disponivel' | 'reservado' | 'em_demonstracao' | 'vendido'
  qtdDisponivel: number
  emDestaque: boolean
  fotos: FotoExistente[]
}

interface PropsFormularioPeca {
  modo: 'nova' | 'editar'
  categorias: Categoria[]
  marcas: Marca[]
  inicial?: PecaInicial
}

export function FormularioPeca({
  modo,
  categorias,
  marcas,
  inicial,
}: PropsFormularioPeca) {
  const router = useRouter()
  const [pendente, startTransition] = useTransition()
  const [previas, setPrevias] = useState<string[]>([])
  const [erro, setErro] = useState<string | null>(null)

  function handleArquivos(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(e.target.files ?? [])
    setPrevias(arquivos.map((a) => URL.createObjectURL(a)))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErro(null)
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      try {
        if (modo === 'nova') {
          await criarPeca(fd)
        } else if (inicial) {
          await atualizarPeca(inicial.id, fd)
        }
      } catch (err) {
        if (err instanceof Error && err.message.includes('NEXT_REDIRECT')) {
          throw err
        }
        setErro(err instanceof Error ? err.message : 'Erro ao salvar')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/pecas"
            className="mb-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> voltar para peças
          </Link>
          <h1 className="font-display text-3xl">
            {modo === 'nova' ? 'Nova peça' : 'Editar peça'}
          </h1>
          {inicial && (
            <p className="mt-1 text-sm text-muted-foreground">
              Slug atual: <code className="text-xs">/peca/{inicial.id}</code>
            </p>
          )}
        </div>
      </div>

      {erro && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {erro}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Coluna principal */}
        <div className="space-y-6">
          <Cartao>
            <CabecalhoCartao>
              <TituloCartao>Informações básicas</TituloCartao>
            </CabecalhoCartao>
            <ConteudoCartao className="space-y-4">
              <div className="space-y-1.5">
                <Rotulo htmlFor="nome">Nome da peça *</Rotulo>
                <Entrada
                  id="nome"
                  name="nome"
                  required
                  defaultValue={inicial?.nome}
                  placeholder="Ex: Top Cropped Essential"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Rotulo htmlFor="categoriaId">Categoria *</Rotulo>
                  <select
                    id="categoriaId"
                    name="categoriaId"
                    required
                    defaultValue={inicial?.categoriaId ?? ''}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">— selecione —</option>
                    {categorias.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Rotulo htmlFor="marcaId">Marca *</Rotulo>
                  <select
                    id="marcaId"
                    name="marcaId"
                    required
                    defaultValue={inicial?.marcaId ?? ''}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">— selecione —</option>
                    {marcas.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nome}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Rotulo htmlFor="tamanho">Tamanho *</Rotulo>
                  <Entrada
                    id="tamanho"
                    name="tamanho"
                    required
                    defaultValue={inicial?.tamanho}
                    placeholder="P / M / G / 38 / único…"
                  />
                </div>
                <div className="space-y-1.5">
                  <Rotulo htmlFor="cor">Cor</Rotulo>
                  <Entrada
                    id="cor"
                    name="cor"
                    defaultValue={inicial?.cor ?? ''}
                    placeholder="Preto, Rosé…"
                  />
                </div>
                <div className="space-y-1.5">
                  <Rotulo htmlFor="tecido">Tecido</Rotulo>
                  <Entrada
                    id="tecido"
                    name="tecido"
                    defaultValue={inicial?.tecido ?? ''}
                    placeholder="Suplex, Algodão…"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Rotulo htmlFor="colecao">Coleção</Rotulo>
                <Entrada
                  id="colecao"
                  name="colecao"
                  defaultValue={inicial?.colecao ?? ''}
                  placeholder="Verão 26, Lançamento…"
                />
              </div>
              <div className="space-y-1.5">
                <Rotulo htmlFor="descricao">Descrição</Rotulo>
                <textarea
                  id="descricao"
                  name="descricao"
                  rows={4}
                  defaultValue={inicial?.descricao ?? ''}
                  placeholder="Detalhes para a vitrine pública (opcional)"
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </ConteudoCartao>
          </Cartao>

          <Cartao>
            <CabecalhoCartao>
              <TituloCartao>Fotos</TituloCartao>
              <DescricaoCartao>
                Aceita JPG/PNG/WebP até 8MB. As fotos são otimizadas e
                convertidas para WebP automaticamente.
              </DescricaoCartao>
            </CabecalhoCartao>
            <ConteudoCartao className="space-y-4">
              {inicial && inicial.fotos.length > 0 && (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                  {inicial.fotos.map((f) => (
                    <div
                      key={f.id}
                      className="group relative aspect-square overflow-hidden rounded-md border border-border bg-muted"
                    >
                      <Image
                        src={f.url}
                        alt=""
                        fill
                        sizes="120px"
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('Remover esta foto?')) {
                            startTransition(() =>
                              removerFotoPeca(f.id, inicial.id),
                            )
                          }
                        }}
                        className="absolute inset-0 grid place-items-center bg-black/0 text-transparent transition group-hover:bg-black/40 group-hover:text-white"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <label
                htmlFor="fotos"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-border bg-muted/30 p-8 text-center transition hover:border-primary/50 hover:bg-muted/50"
              >
                <UploadCloud className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">
                  Clique para adicionar fotos
                </p>
                <p className="text-xs text-muted-foreground">
                  Você pode selecionar várias de uma vez
                </p>
                <input
                  id="fotos"
                  name="fotos"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={handleArquivos}
                />
              </label>

              {previas.length > 0 && (
                <div>
                  <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">
                    Novas fotos a enviar
                  </p>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                    {previas.map((url, i) => (
                      <div
                        key={i}
                        className="relative aspect-square overflow-hidden rounded-md border border-primary/30 bg-muted"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </ConteudoCartao>
          </Cartao>
        </div>

        {/* Coluna lateral */}
        <div className="space-y-6">
          <Cartao>
            <CabecalhoCartao>
              <TituloCartao>Disponibilidade</TituloCartao>
            </CabecalhoCartao>
            <ConteudoCartao className="space-y-4">
              <div className="space-y-1.5">
                <Rotulo htmlFor="status">Status *</Rotulo>
                <select
                  id="status"
                  name="status"
                  required
                  defaultValue={inicial?.status ?? 'disponivel'}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="disponivel">Disponível</option>
                  <option value="reservado">Reservado</option>
                  <option value="em_demonstracao">Em demonstração</option>
                  <option value="vendido">Vendido</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Rotulo htmlFor="qtdDisponivel">Quantidade *</Rotulo>
                <Entrada
                  id="qtdDisponivel"
                  name="qtdDisponivel"
                  type="number"
                  min={0}
                  required
                  defaultValue={inicial?.qtdDisponivel ?? 1}
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="emDestaque"
                  defaultChecked={inicial?.emDestaque ?? false}
                  className="h-4 w-4 rounded border-border text-primary"
                />
                Destacar na home (carrossel principal)
              </label>
            </ConteudoCartao>
          </Cartao>

          <div className="flex flex-col gap-2">
            <Botao type="submit" disabled={pendente} className="w-full">
              {pendente
                ? 'Salvando...'
                : modo === 'nova'
                ? 'Criar peça'
                : 'Salvar alterações'}
            </Botao>
            <Botao
              type="button"
              variante="contorno"
              onClick={() => router.push('/admin/pecas')}
              disabled={pendente}
              className="w-full"
            >
              Cancelar
            </Botao>
          </div>
        </div>
      </div>
    </form>
  )
}
