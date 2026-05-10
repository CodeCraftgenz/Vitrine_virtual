import { Cabecalho } from '@/frontend/publico/layout/Cabecalho'
import { Rodape } from '@/frontend/publico/layout/Rodape'

export default function LayoutPublico({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Cabecalho />
      <main className="min-h-[calc(100vh-200px)]">{children}</main>
      <Rodape />
    </>
  )
}
