import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Sobre' }

export default function PaginaSobre() {
  return (
    <div className="container max-w-2xl py-20">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">
        Sobre
      </p>
      <h1 className="mt-2 font-display text-4xl">Atendimento que respeita o seu tempo</h1>
      <div className="prose prose-stone mt-6 max-w-none">
        <p>
          A consultora seleciona pessoalmente cada peça com base no seu estilo,
          tamanho e ocasião. Nada de sair correndo entre lojas — a vitrine vai
          até você.
        </p>
        <p className="text-muted-foreground">
          Página configurável pela proprietária no admin (em breve).
        </p>
      </div>
    </div>
  )
}
