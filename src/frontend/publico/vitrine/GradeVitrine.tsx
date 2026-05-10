import { CartaoPeca } from './CartaoPeca'
import type { PecaVitrine } from '@backend/modulos/pecas/queries'

interface PropsGradeVitrine {
  pecas: PecaVitrine[]
}

export function GradeVitrine({ pecas }: PropsGradeVitrine) {
  if (pecas.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-muted/30 p-12 text-center">
        <p className="font-display text-lg text-foreground">
          Nenhuma peça encontrada
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Tente ajustar os filtros — ou volte mais tarde, novas peças chegam toda semana.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {pecas.map((peca) => (
        <CartaoPeca key={peca.id} peca={peca} />
      ))}
    </div>
  )
}
