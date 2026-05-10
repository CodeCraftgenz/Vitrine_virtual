import { Cracha } from '@/frontend/compartilhado/ui/cracha'
import type { StatusMala, ResultadoDemo } from '../../../../banco/schema/malas'

const statusConfig: Record<
  StatusMala,
  { texto: string; variante: 'sucesso' | 'accent' | 'destrutivo' | 'suave' | 'padrao' }
> = {
  planejada: { texto: 'Planejada', variante: 'padrao' },
  em_curso: { texto: 'Em curso', variante: 'accent' },
  concluida: { texto: 'Concluída', variante: 'sucesso' },
  cancelada: { texto: 'Cancelada', variante: 'suave' },
}

export function CrachaStatusMala({ status }: { status: StatusMala }) {
  const { texto, variante } = statusConfig[status]
  return <Cracha variante={variante}>{texto}</Cracha>
}

const resultadoConfig: Record<
  ResultadoDemo,
  {
    texto: string
    variante: 'sucesso' | 'accent' | 'destrutivo' | 'suave' | 'padrao'
  }
> = {
  demonstrada: { texto: 'Apenas demonstrada', variante: 'suave' },
  aprovada: { texto: 'Aprovada', variante: 'accent' },
  vendida: { texto: 'Vendida ✓', variante: 'sucesso' },
  recusada: { texto: 'Recusada', variante: 'destrutivo' },
  devolvida: { texto: 'Devolvida', variante: 'suave' },
  interesse_futuro: { texto: 'Interesse futuro', variante: 'accent' },
}

export function CrachaResultadoDemo({ resultado }: { resultado: ResultadoDemo }) {
  const { texto, variante } = resultadoConfig[resultado]
  return <Cracha variante={variante}>{texto}</Cracha>
}

export const RESULTADO_LABEL = Object.fromEntries(
  Object.entries(resultadoConfig).map(([k, v]) => [k, v.texto]),
) as Record<ResultadoDemo, string>
