import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { GradeVitrine } from '@/frontend/publico/vitrine/GradeVitrine'
import { JsonLd } from '@/frontend/publico/seo/JsonLd'
import { listarPecasVitrine } from '@backend/modulos/pecas/queries'

const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5511999999999'
const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3010'

export const dynamic = 'force-dynamic'

export default async function PaginaInicial() {
  const todas = await listarPecasVitrine()
  const destaques = todas.filter((p) => p.emDestaque).slice(0, 4)
  const fallback = destaques.length === 0 ? todas.slice(0, 4) : destaques

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: 'VitrineCraft',
    description:
      'Vitrine digital para atendimento de moda domiciliar personalizado.',
    url: baseUrl,
    telephone: `+${whatsapp}`,
    image: `${baseUrl}/og-image.jpg`,
    priceRange: '$$',
    paymentAccepted: 'Cash, Credit Card, PIX',
    currenciesAccepted: 'BRL',
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      {/* Hero */}
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center animate-fade-up">
          <span className="mb-6 inline-block rounded-full border border-border bg-card px-4 py-1.5 text-xs uppercase tracking-widest text-muted-foreground">
            Atendimento Personalizado
          </span>
          <h1 className="font-display text-5xl leading-tight md:text-7xl">
            Moda escolhida<br />
            <span className="italic text-primary">para você</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground text-pretty">
            Peças cuidadosamente selecionadas, atendimento sob medida.
            Veja o que está disponível e fale direto com a consultora.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/vitrine"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-8 py-3 text-sm font-medium text-primary-foreground shadow-soft transition hover:bg-primary/90"
            >
              Ver Vitrine <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-md border border-border bg-card px-8 py-3 text-sm font-medium text-foreground transition hover:bg-muted"
            >
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Destaques */}
      {fallback.length > 0 && (
        <section className="container border-t border-border py-16">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                Selecionadas para você
              </p>
              <h2 className="mt-2 font-display text-3xl md:text-4xl">
                {destaques.length > 0 ? 'Peças em destaque' : 'Recém-chegadas'}
              </h2>
            </div>
            <Link
              href="/vitrine"
              className="hidden items-center gap-1.5 text-sm text-muted-foreground transition hover:text-primary md:inline-flex"
            >
              Ver todas <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <GradeVitrine pecas={fallback} />
        </section>
      )}

      {/* Como funciona */}
      <section className="container border-t border-border py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Como funciona
          </p>
          <h2 className="mt-2 font-display text-3xl">
            Atendimento que vai até você
          </h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              n: '01',
              titulo: 'Você escolhe',
              texto:
                'Veja a vitrine, salve o que gostar e mande mensagem pelo WhatsApp.',
            },
            {
              n: '02',
              titulo: 'A consultora vai até você',
              texto:
                'Levamos uma seleção pensada no seu estilo, tamanho e ocasião.',
            },
            {
              n: '03',
              titulo: 'Experimenta sem pressa',
              texto:
                'Sem pressão, sem fila. Você decide o que gostou na hora.',
            },
          ].map((passo) => (
            <div
              key={passo.n}
              className="rounded-lg border border-border bg-card p-6 shadow-soft"
            >
              <span className="font-display text-3xl text-primary">
                {passo.n}
              </span>
              <h3 className="mt-3 font-display text-xl">{passo.titulo}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {passo.texto}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
