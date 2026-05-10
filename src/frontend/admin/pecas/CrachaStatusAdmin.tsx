import { Cracha } from '@/frontend/compartilhado/ui/cracha'
import type { StatusPeca } from '../../../../banco/schema/pecas'

const config: Record<
  StatusPeca,
  { texto: string; variante: 'sucesso' | 'accent' | 'destrutivo' | 'suave' }
> = {
  disponivel: { texto: 'Disponível', variante: 'sucesso' },
  reservado: { texto: 'Reservado', variante: 'accent' },
  em_demonstracao: { texto: 'Em demonstração', variante: 'accent' },
  vendido: { texto: 'Vendido', variante: 'suave' },
}

export function CrachaStatusAdmin({ status }: { status: StatusPeca }) {
  const { texto, variante } = config[status]
  return <Cracha variante={variante}>{texto}</Cracha>
}
