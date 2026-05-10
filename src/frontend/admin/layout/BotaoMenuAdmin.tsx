'use client'

import { Menu } from 'lucide-react'
import { EVENTO_ABRIR_MENU_ADMIN } from './BarraLateral'

export function BotaoMenuAdmin() {
  return (
    <button
      type="button"
      onClick={() =>
        document.dispatchEvent(new CustomEvent(EVENTO_ABRIR_MENU_ADMIN))
      }
      className="grid h-9 w-9 place-items-center rounded-md border border-border bg-card text-foreground transition hover:bg-muted lg:hidden"
      aria-label="Abrir menu"
    >
      <Menu className="h-4 w-4" />
    </button>
  )
}
