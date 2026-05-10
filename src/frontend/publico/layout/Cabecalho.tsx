import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { MenuMobilePublico } from './MenuMobilePublico'

const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5511999999999'

export function Cabecalho() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
      <div className="container flex items-center justify-between py-4">
        <Link href="/" className="font-display text-2xl tracking-tight">
          Vitrine<span className="text-primary">Craft</span>
        </Link>
        <nav className="hidden gap-8 text-sm text-muted-foreground md:flex">
          <Link href="/" className="transition hover:text-foreground">
            Início
          </Link>
          <Link href="/vitrine" className="transition hover:text-foreground">
            Vitrine
          </Link>
          <Link href="/sobre" className="transition hover:text-foreground">
            Sobre
          </Link>
          <Link href="/contato" className="transition hover:text-foreground">
            Contato
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-foreground transition hover:border-primary hover:text-primary md:inline-flex"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <MenuMobilePublico />
        </div>
      </div>
    </header>
  )
}
