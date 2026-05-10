'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, MessageCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5511999999999'

const itens = [
  { href: '/', rotulo: 'Início' },
  { href: '/vitrine', rotulo: 'Vitrine' },
  { href: '/sobre', rotulo: 'Sobre' },
  { href: '/contato', rotulo: 'Contato' },
]

export function MenuMobilePublico() {
  const [aberto, setAberto] = useState(false)
  const pathname = usePathname()

  // fecha ao navegar
  useEffect(() => {
    setAberto(false)
  }, [pathname])

  // bloqueia scroll do body quando aberto
  useEffect(() => {
    document.body.style.overflow = aberto ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [aberto])

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="grid h-10 w-10 place-items-center rounded-md text-foreground transition hover:bg-muted md:hidden"
        aria-label="Abrir menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {aberto && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            onClick={() => setAberto(false)}
            className="absolute inset-0 bg-foreground/30 backdrop-blur-sm animate-fade-in"
            aria-label="Fechar menu"
          />
          <div className="absolute right-0 top-0 flex h-full w-72 max-w-[85vw] flex-col bg-background shadow-xl animate-fade-up">
            <div className="flex items-center justify-between border-b border-border p-5">
              <p className="font-display text-xl">
                Vitrine<span className="text-primary">Craft</span>
              </p>
              <button
                type="button"
                onClick={() => setAberto(false)}
                className="grid h-10 w-10 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Fechar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 p-3">
              {itens.map((item) => {
                const ativo = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center rounded-md px-4 py-3 text-base transition',
                      ativo
                        ? 'bg-primary/10 text-primary'
                        : 'text-foreground hover:bg-muted',
                    )}
                  >
                    {item.rotulo}
                  </Link>
                )
              })}
            </nav>

            <div className="border-t border-border p-5">
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-soft"
              >
                <MessageCircle className="h-4 w-4" />
                Falar no WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
