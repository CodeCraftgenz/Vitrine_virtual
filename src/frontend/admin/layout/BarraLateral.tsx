'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Shirt,
  Tag,
  Bookmark,
  Users,
  Briefcase,
  CalendarCheck,
  ClipboardList,
  BarChart3,
  Settings,
  X,
} from 'lucide-react'

export const EVENTO_ABRIR_MENU_ADMIN = 'vitrinecraft:abrir-menu-admin'
import { cn } from '@/lib/utils'

const itens = [
  { href: '/admin/dashboard', icone: LayoutDashboard, rotulo: 'Dashboard' },
  { href: '/admin/pecas', icone: Shirt, rotulo: 'Peças' },
  { href: '/admin/categorias', icone: Tag, rotulo: 'Categorias' },
  { href: '/admin/marcas', icone: Bookmark, rotulo: 'Marcas' },
  { href: '/admin/clientes', icone: Users, rotulo: 'Clientes' },
  { href: '/admin/malas', icone: Briefcase, rotulo: 'Malas' },
  { href: '/admin/visitas', icone: CalendarCheck, rotulo: 'Visitas' },
  { href: '/admin/vendas', icone: ClipboardList, rotulo: 'Vendas' },
  { href: '/admin/relatorios', icone: BarChart3, rotulo: 'Relatórios' },
  { href: '/admin/configuracoes', icone: Settings, rotulo: 'Configurações' },
]

function ConteudoSidebar({
  pathname,
  onClickItem,
}: {
  pathname: string
  onClickItem?: () => void
}) {
  return (
    <>
      <div className="border-b border-border px-6 py-5">
        <Link
          href="/admin/dashboard"
          onClick={onClickItem}
          className="font-display text-xl"
        >
          Vitrine<span className="text-primary">Craft</span>
        </Link>
        <p className="mt-1 text-[10px] uppercase tracking-widest text-muted-foreground">
          Painel admin
        </p>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {itens.map((item) => {
          const ativo = pathname.startsWith(item.href)
          const Icone = item.icone
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClickItem}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition',
                ativo
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icone className="h-4 w-4" />
              {item.rotulo}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-border px-3 py-3 text-[10px] text-muted-foreground">
        VitrineCraft · admin
      </div>
    </>
  )
}

export function BarraLateral() {
  const pathname = usePathname()
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    setAberto(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = aberto ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [aberto])

  // Escuta evento disparado pelo botão hambúrguer no header admin
  useEffect(() => {
    const abrir = () => setAberto(true)
    document.addEventListener(EVENTO_ABRIR_MENU_ADMIN, abrir)
    return () => document.removeEventListener(EVENTO_ABRIR_MENU_ADMIN, abrir)
  }, [])

  return (
    <>
      {/* Sidebar fixa em desktop */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card lg:flex">
        <ConteudoSidebar pathname={pathname} />
      </aside>

      {/* Drawer mobile */}
      {aberto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            onClick={() => setAberto(false)}
            className="absolute inset-0 bg-foreground/30 backdrop-blur-sm animate-fade-in"
            aria-label="Fechar menu"
          />
          <aside className="absolute left-0 top-0 flex h-full w-64 max-w-[85vw] flex-col bg-card shadow-xl animate-fade-up">
            <button
              type="button"
              onClick={() => setAberto(false)}
              className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Fechar"
            >
              <X className="h-4 w-4" />
            </button>
            <ConteudoSidebar
              pathname={pathname}
              onClickItem={() => setAberto(false)}
            />
          </aside>
        </div>
      )}
    </>
  )
}
