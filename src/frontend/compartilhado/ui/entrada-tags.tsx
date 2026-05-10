'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PropsEntradaTags {
  id?: string
  name: string
  defaultValue?: string | null
  placeholder?: string
  variante?: 'padrao' | 'preferida' | 'rejeitada'
  className?: string
}

const corVariante = {
  padrao: 'bg-muted text-muted-foreground',
  preferida: 'bg-success/15 text-success',
  rejeitada: 'bg-destructive/15 text-destructive',
}

export function EntradaTags({
  id,
  name,
  defaultValue,
  placeholder = 'Digite e Enter para adicionar',
  variante = 'padrao',
  className,
}: PropsEntradaTags) {
  const inicial = (defaultValue ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const [tags, setTags] = useState<string[]>(inicial)
  const [valor, setValor] = useState('')

  function adicionar(novo: string) {
    const t = novo.trim()
    if (!t) return
    if (tags.some((x) => x.toLowerCase() === t.toLowerCase())) {
      setValor('')
      return
    }
    setTags([...tags, t])
    setValor('')
  }

  function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      adicionar(valor)
    } else if (e.key === 'Backspace' && valor === '' && tags.length > 0) {
      setTags(tags.slice(0, -1))
    }
  }

  return (
    <div
      className={cn(
        'flex min-h-10 flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5 text-sm focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background',
        className,
      )}
    >
      {tags.map((tag) => (
        <span
          key={tag}
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs',
            corVariante[variante],
          )}
        >
          {tag}
          <button
            type="button"
            onClick={() => setTags(tags.filter((t) => t !== tag))}
            className="rounded-full p-0.5 transition hover:bg-black/10"
            aria-label={`Remover ${tag}`}
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={valor}
        onChange={(e) => setValor(e.target.value)}
        onKeyDown={handleKey}
        onBlur={() => {
          if (valor.trim()) adicionar(valor)
        }}
        placeholder={tags.length === 0 ? placeholder : ''}
        className="flex-1 border-0 bg-transparent px-1 py-0 text-sm outline-none placeholder:text-muted-foreground"
      />
      {/* Hidden input enviado no form: CSV */}
      <input type="hidden" name={name} value={tags.join(', ')} />
    </div>
  )
}
