import { Construction, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import {
  Cartao,
  CabecalhoCartao,
  ConteudoCartao,
  DescricaoCartao,
  TituloCartao,
} from '@/frontend/compartilhado/ui/cartao'
import { Cracha } from '@/frontend/compartilhado/ui/cracha'

interface PropsPaginaEmConstrucao {
  titulo: string
  descricao: string
  fase: string
  itens: string[]
  rotaProxima?: { href: string; rotulo: string }
}

export function PaginaEmConstrucao({
  titulo,
  descricao,
  fase,
  itens,
  rotaProxima,
}: PropsPaginaEmConstrucao) {
  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Em construção
          </p>
          <h1 className="mt-1 font-display text-3xl">{titulo}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            {descricao}
          </p>
        </div>
        <Cracha variante="accent">{fase}</Cracha>
      </div>

      <Cartao>
        <CabecalhoCartao>
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary">
              <Construction className="h-5 w-5" />
            </div>
            <div>
              <TituloCartao>O que vem nesta área</TituloCartao>
              <DescricaoCartao>
                Funcionalidades planejadas para a {fase}
              </DescricaoCartao>
            </div>
          </div>
        </CabecalhoCartao>
        <ConteudoCartao>
          <ul className="space-y-2.5 text-sm">
            {itens.map((item) => (
              <li key={item} className="flex gap-3">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                <span className="text-foreground">{item}</span>
              </li>
            ))}
          </ul>

          {rotaProxima && (
            <Link
              href={rotaProxima.href}
              className="mt-6 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
            >
              {rotaProxima.rotulo} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </ConteudoCartao>
      </Cartao>
    </div>
  )
}
