import { BarraLateral } from '@/frontend/admin/layout/BarraLateral'
import { CabecalhoAdmin } from '@/frontend/admin/layout/CabecalhoAdmin'

export default function LayoutPainel({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-muted/30">
      <BarraLateral />
      <div className="flex flex-1 flex-col">
        <CabecalhoAdmin />
        <main className="flex-1 p-6 lg:p-10">{children}</main>
      </div>
    </div>
  )
}
