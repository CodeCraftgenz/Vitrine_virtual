'use client'

import { useState, useTransition } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import {
  criarCategoria,
  atualizarCategoria,
  deletarCategoria,
} from '@backend/modulos/categorias/actions'
import { Botao } from '@/frontend/compartilhado/ui/botao'
import { Cracha } from '@/frontend/compartilhado/ui/cracha'
import { Entrada } from '@/frontend/compartilhado/ui/entrada'
import { Rotulo } from '@/frontend/compartilhado/ui/rotulo'
import type { Categoria } from '../../../../banco/schema/categorias'

export function GerenciadorCategorias({
  categorias,
}: {
  categorias: Categoria[]
}) {
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [criando, setCriando] = useState(false)
  const [pendente, startTransition] = useTransition()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {categorias.length} {categorias.length === 1 ? 'categoria' : 'categorias'}
        </p>
        {!criando && (
          <Botao tamanho="sm" onClick={() => setCriando(true)}>
            <Plus className="h-4 w-4" />
            Nova
          </Botao>
        )}
      </div>

      {criando && (
        <FormCategoria
          onCancel={() => setCriando(false)}
          onSubmit={async (fd) => {
            startTransition(async () => {
              await criarCategoria(fd)
              setCriando(false)
            })
          }}
          pendente={pendente}
        />
      )}

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/30 text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="w-[60px] py-3 pl-4 text-left">Ordem</th>
              <th className="py-3 px-4 text-left">Nome</th>
              <th className="py-3 px-4 text-left">Slug</th>
              <th className="py-3 px-4 text-left">Status</th>
              <th className="w-[100px] py-3 pr-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {categorias.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-muted-foreground">
                  Nenhuma categoria cadastrada
                </td>
              </tr>
            )}
            {categorias.map((c) =>
              editandoId === c.id ? (
                <tr key={c.id}>
                  <td colSpan={5}>
                    <FormCategoria
                      inicial={c}
                      onCancel={() => setEditandoId(null)}
                      onSubmit={async (fd) => {
                        startTransition(async () => {
                          await atualizarCategoria(c.id, fd)
                          setEditandoId(null)
                        })
                      }}
                      pendente={pendente}
                    />
                  </td>
                </tr>
              ) : (
                <tr
                  key={c.id}
                  className="border-b border-border/60 last:border-b-0 hover:bg-muted/20"
                >
                  <td className="py-2 pl-4 text-muted-foreground">{c.ordem}</td>
                  <td className="py-2 px-4 font-medium">{c.nome}</td>
                  <td className="py-2 px-4 font-mono text-xs text-muted-foreground">
                    {c.slug}
                  </td>
                  <td className="py-2 px-4">
                    {c.ativa ? (
                      <Cracha variante="sucesso">Ativa</Cracha>
                    ) : (
                      <Cracha variante="suave">Inativa</Cracha>
                    )}
                  </td>
                  <td className="py-2 pr-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setEditandoId(c.id)}
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title="Editar"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (
                            confirm(
                              `Remover "${c.nome}"? Peças nessa categoria ficarão sem categoria.`,
                            )
                          ) {
                            startTransition(() => deletarCategoria(c.id))
                          }
                        }}
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        title="Remover"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function FormCategoria({
  inicial,
  onSubmit,
  onCancel,
  pendente,
}: {
  inicial?: Categoria
  onSubmit: (fd: FormData) => void | Promise<void>
  onCancel: () => void
  pendente: boolean
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(new FormData(e.currentTarget))
      }}
      className="grid gap-3 border-b border-border bg-muted/30 p-4 md:grid-cols-[1fr_100px_100px_auto]"
    >
      <div className="space-y-1">
        <Rotulo htmlFor="nome">Nome</Rotulo>
        <Entrada
          id="nome"
          name="nome"
          required
          minLength={2}
          defaultValue={inicial?.nome}
          placeholder="Ex: Tops"
        />
      </div>
      <div className="space-y-1">
        <Rotulo htmlFor="ordem">Ordem</Rotulo>
        <Entrada
          id="ordem"
          name="ordem"
          type="number"
          min={0}
          defaultValue={inicial?.ordem ?? 0}
        />
      </div>
      <div className="flex items-end gap-2">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="ativa"
            defaultChecked={inicial?.ativa ?? true}
            className="h-4 w-4 rounded border-border text-primary"
          />
          Ativa
        </label>
      </div>
      <div className="flex items-end gap-2">
        <Botao type="submit" disabled={pendente} tamanho="sm">
          {inicial ? 'Salvar' : 'Criar'}
        </Botao>
        <Botao
          type="button"
          variante="contorno"
          tamanho="sm"
          onClick={onCancel}
          disabled={pendente}
        >
          <X className="h-4 w-4" />
        </Botao>
      </div>
    </form>
  )
}
