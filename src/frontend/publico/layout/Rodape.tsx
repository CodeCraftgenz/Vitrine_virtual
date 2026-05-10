import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { IconeInstagram } from '@/frontend/compartilhado/ui/icones-marca'

const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5511999999999'
const instagram = process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE ?? ''

export function Rodape() {
  return (
    <footer className="mt-24 border-t border-border bg-muted/30">
      <div className="container grid gap-10 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-xl text-foreground">
            Vitrine<span className="text-primary">Craft</span>
          </p>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Vitrine + CRM para atendimento de moda personalizado. Atendimento
            domiciliar, peças cuidadosamente selecionadas.
          </p>
        </div>

        <div>
          <p className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">
            Navegar
          </p>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/" className="text-foreground hover:text-primary">
                Início
              </Link>
            </li>
            <li>
              <Link href="/vitrine" className="text-foreground hover:text-primary">
                Vitrine
              </Link>
            </li>
            <li>
              <Link href="/sobre" className="text-foreground hover:text-primary">
                Sobre
              </Link>
            </li>
            <li>
              <Link href="/contato" className="text-foreground hover:text-primary">
                Contato
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">
            Falar com a consultora
          </p>
          <div className="flex flex-col gap-2 text-sm">
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-foreground hover:text-primary"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
            {instagram && (
              <a
                href={`https://instagram.com/${instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-foreground hover:text-primary"
              >
                <IconeInstagram className="h-4 w-4" />@{instagram}
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container py-5 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} VitrineCraft — Vitrine + CRM para
          atendimento de moda
        </div>
      </div>
    </footer>
  )
}
