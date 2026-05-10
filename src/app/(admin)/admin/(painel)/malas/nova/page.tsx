import type { Metadata } from 'next'
import { listarClientes } from '@backend/modulos/clientes/queries'
import { listarPecasVitrine } from '@backend/modulos/pecas/queries'
import { WizardNovaMala } from '@/frontend/admin/malas/WizardNovaMala'

export const metadata: Metadata = { title: 'Nova mala' }
export const dynamic = 'force-dynamic'

export default async function PaginaNovaMala() {
  const [clientes, pecas] = await Promise.all([
    listarClientes(),
    listarPecasVitrine({ apenasDisponiveis: true }),
  ])

  return <WizardNovaMala clientes={clientes} pecasDisponiveis={pecas} />
}
