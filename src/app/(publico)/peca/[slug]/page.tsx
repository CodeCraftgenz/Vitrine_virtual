import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ArrowLeft, MessageCircle, Ruler, Tag } from 'lucide-react'
import { CrachaStatus } from '@/frontend/publico/vitrine/CrachaStatus'
import { JsonLd } from '@/frontend/publico/seo/JsonLd'
import { buscarPecaPorSlug } from '@backend/modulos/pecas/queries'

const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5511999999999'
const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3010'

export const dynamic = 'force-dynamic'

interface PropsDetalhePeca {
  params: { slug: string }
}

export async function generateMetadata({
  params,
}: PropsDetalhePeca): Promise<Metadata> {
  const peca = await buscarPecaPorSlug(params.slug)
  if (!peca) return { title: 'Peça não encontrada' }
  return {
    title: peca.nome,
    description: [
      peca.marcaNome,
      peca.categoriaNome,
      `Tam ${peca.tamanho}`,
      peca.cor,
    ]
      .filter(Boolean)
      .join(' · '),
    openGraph: {
      title: `${peca.nome} — VitrineCraft`,
      description: peca.marcaNome ?? '',
      images: peca.fotos[0]
        ? [{ url: peca.fotos[0].url, width: 800, height: 1067 }]
        : [],
    },
  }
}

export default async function PaginaDetalhePeca({ params }: PropsDetalhePeca) {
  const peca = await buscarPecaPorSlug(params.slug)
  if (!peca) notFound()

  const indisponivel =
    peca.status === 'vendido' || peca.qtdDisponivel === 0
  const fotoPrincipal = peca.fotos[0]?.url

  const mensagem = encodeURIComponent(
    `Olá! Tenho interesse na peça "${peca.nome}"${
      peca.marcaNome ? ` (${peca.marcaNome}` : ''
    }${peca.tamanho ? `, Tam ${peca.tamanho}` : ''}${peca.cor ? `, ${peca.cor}` : ''}${
      peca.marcaNome ? ')' : ''
    }. Quando podemos marcar?`,
  )

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: peca.nome,
    description: peca.descricao ?? `${peca.marcaNome ?? ''} · ${peca.categoriaNome ?? ''}`.trim(),
    image: peca.fotos.map((f) => f.url),
    sku: peca.id,
    brand: peca.marcaNome
      ? { '@type': 'Brand', name: peca.marcaNome }
      : undefined,
    category: peca.categoriaNome ?? undefined,
    color: peca.cor ?? undefined,
    size: peca.tamanho,
    material: peca.tecido ?? undefined,
    url: `${baseUrl}/peca/${peca.slug}`,
    offers: {
      '@type': 'Offer',
      url: `${baseUrl}/peca/${peca.slug}`,
      availability: indisponivel
        ? 'https://schema.org/OutOfStock'
        : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  }

  return (
    <div className="container py-10">
      <JsonLd data={jsonLd} />
      <Link
        href="/vitrine"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Voltar para a vitrine
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Galeria */}
        <div className="space-y-4">
          <div className="relative aspect-[3/4] overflow-hidden rounded-lg border border-border bg-muted">
            {fotoPrincipal ? (
              <Image
                src={fotoPrincipal}
                alt={peca.nome}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="grid h-full place-items-center text-sm text-muted-foreground">
                Sem foto
              </div>
            )}
            <div className="absolute left-4 top-4 flex flex-col gap-2">
              {peca.emDestaque && (
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                  Destaque
                </span>
              )}
            </div>
            <div className="absolute right-4 top-4">
              <CrachaStatus status={peca.status} />
            </div>
          </div>

          {/* Galeria de miniaturas (se houver mais fotos) */}
          {peca.fotos.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {peca.fotos.slice(1, 5).map((f) => (
                <div
                  key={f.id}
                  className="relative aspect-square overflow-hidden rounded-md border border-border bg-muted"
                >
                  <Image
                    src={f.url}
                    alt=""
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detalhes */}
        <div className="flex flex-col gap-6">
          <div>
            {peca.marcaNome && (
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                {peca.marcaNome}
              </p>
            )}
            <h1 className="mt-2 font-display text-4xl leading-tight md:text-5xl">
              {peca.nome}
            </h1>
            {peca.descricao && (
              <p className="mt-4 text-muted-foreground text-pretty">
                {peca.descricao}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-card p-5 text-sm">
            {peca.categoriaNome && (
              <Detalhe
                icone={<Tag className="h-4 w-4" />}
                rotulo="Categoria"
                valor={peca.categoriaNome}
              />
            )}
            <Detalhe
              icone={<Ruler className="h-4 w-4" />}
              rotulo="Tamanho"
              valor={peca.tamanho}
            />
            {peca.cor && <Detalhe rotulo="Cor" valor={peca.cor} />}
            {peca.tecido && <Detalhe rotulo="Tecido" valor={peca.tecido} />}
            {peca.colecao && <Detalhe rotulo="Coleção" valor={peca.colecao} />}
          </div>

          {indisponivel ? (
            <div className="rounded-lg border border-border bg-muted p-5 text-sm text-muted-foreground">
              Esta peça não está disponível no momento. Mande mensagem para
              avisarmos quando voltar — ou ver alternativas parecidas.
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Atendimento presencial — a consultora leva até você para
              experimentar sem compromisso.
            </p>
          )}

          <a
            href={`https://wa.me/${whatsapp}?text=${mensagem}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-8 py-3 text-sm font-medium text-primary-foreground shadow-soft transition hover:bg-primary/90"
          >
            <MessageCircle className="h-4 w-4" />
            Tenho interesse — falar no WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}

function Detalhe({
  icone,
  rotulo,
  valor,
}: {
  icone?: React.ReactNode
  rotulo: string
  valor: string
}) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted-foreground">
        {icone}
        {rotulo}
      </p>
      <p className="mt-1 font-medium text-foreground">{valor}</p>
    </div>
  )
}
