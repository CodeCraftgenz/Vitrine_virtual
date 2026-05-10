import type { Metadata } from 'next'
import { MessageCircle } from 'lucide-react'
import { IconeInstagram } from '@/frontend/compartilhado/ui/icones-marca'

export const metadata: Metadata = { title: 'Contato' }

const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5511999999999'
const instagram = process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE ?? ''

export default function PaginaContato() {
  return (
    <div className="container max-w-xl py-20">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">
        Contato
      </p>
      <h1 className="mt-2 font-display text-4xl">Vamos conversar</h1>
      <p className="mt-4 text-muted-foreground">
        Atendimento direto pelo WhatsApp — sem formulários, sem espera.
      </p>

      <div className="mt-8 flex flex-col gap-3">
        <a
          href={`https://wa.me/${whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-8 py-3 text-sm font-medium text-primary-foreground shadow-soft transition hover:bg-primary/90"
        >
          <MessageCircle className="h-4 w-4" />
          Abrir WhatsApp
        </a>
        {instagram && (
          <a
            href={`https://instagram.com/${instagram}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-card px-8 py-3 text-sm font-medium text-foreground transition hover:bg-muted"
          >
            <IconeInstagram className="h-4 w-4" />
            Instagram @{instagram}
          </a>
        )}
      </div>
    </div>
  )
}
