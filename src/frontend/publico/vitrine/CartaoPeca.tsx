import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { CrachaStatus } from './CrachaStatus'
import type { PecaVitrine } from '@backend/modulos/pecas/queries'

interface PropsCartaoPeca {
  peca: PecaVitrine
}

export function CartaoPeca({ peca }: PropsCartaoPeca) {
  const indisponivel =
    peca.status === 'vendido' || peca.qtdDisponivel === 0

  return (
    <Link
      href={`/peca/${peca.slug}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-soft transition hover:shadow-card-hover',
        indisponivel && 'opacity-70',
      )}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        {peca.foto ? (
          <Image
            src={peca.foto}
            alt={peca.nome}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-xs uppercase tracking-widest text-muted-foreground">
            sem foto
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {peca.emDestaque && (
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
              Destaque
            </span>
          )}
        </div>
        <div className="absolute right-3 top-3">
          <CrachaStatus status={peca.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {peca.marcaNome && (
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            {peca.marcaNome}
          </p>
        )}
        <h3 className="font-display text-base leading-tight text-foreground">
          {peca.nome}
        </h3>
        <p className="text-xs text-muted-foreground">
          {[peca.categoriaNome, `Tam ${peca.tamanho}`, peca.cor]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </div>
    </Link>
  )
}
