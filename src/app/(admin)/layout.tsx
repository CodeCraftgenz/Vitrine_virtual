import { ProvedorTema } from '@/frontend/compartilhado/providers/ProvedorTema'

export default function LayoutAdmin({
  children,
}: {
  children: React.ReactNode
}) {
  return <ProvedorTema>{children}</ProvedorTema>
}
